import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import bcrypt from "bcrypt";
import validator from "validator";
import prisma from "../lib/prisma.js";
import { sendOtpEmail } from "../services/email.service.js";

const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_COOLDOWN_MS = 60 * 1000;
const RESET_CHALLENGE_TTL_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

function normalizedEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function otpSecret() {
  const secret = process.env.OTP_HASH_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) throw new Error("OTP_HASH_SECRET must contain at least 32 bytes");
  return secret;
}

function hashOtp(email, purpose, code) {
  return createHmac("sha256", otpSecret()).update(`${purpose}:${email}:${code}`).digest("hex");
}

function hashChallenge(token) {
  return createHash("sha256").update(token).digest("hex");
}

function matchesHash(expected, actual) {
  if (typeof expected !== "string" || typeof actual !== "string") return false;
  const left = Buffer.from(expected, "hex");
  const right = Buffer.from(actual, "hex");
  return left.length === right.length && left.length > 0 && timingSafeEqual(left, right);
}

function getOtpCode() {
  return String(randomInt(100000, 1000000));
}

function cooldownRemaining(createdAt) {
  return Math.max(0, Math.ceil((createdAt.getTime() + OTP_COOLDOWN_MS - Date.now()) / 1000));
}

async function issueOtp({ email, purpose, name = null, passwordHash = null, recipientName = null, shouldSend = true }) {
  const code = getOtpCode();
  let record;
  try {
    record = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`${email}:${purpose}`}, 0))`;
      const latest = await tx.emailOtp.findFirst({ where: { email, purpose }, orderBy: { createdAt: "desc" }, select: { createdAt: true } });
      const remaining = latest ? cooldownRemaining(latest.createdAt) : 0;
      if (remaining > 0) return { cooldown: remaining };

      await tx.emailOtp.updateMany({ where: { email, purpose, consumedAt: null }, data: { consumedAt: new Date() } });
      return tx.emailOtp.create({ data: {
        email,
        purpose,
        codeHash: hashOtp(email, purpose, code),
        name,
        passwordHash,
        expiresAt: new Date(Date.now() + OTP_TTL_MS),
      } });
    });
  } catch (error) {
    if (error.code === "P2002" || error.code === "P2034") return { cooldown: 60 };
    throw error;
  }

  if (record.cooldown) return record;
  if (!shouldSend) return { sent: false, record };
  try {
    await sendOtpEmail({ email, name: recipientName || name, otp: code, purpose });
    return { sent: true, record };
  } catch (error) {
    await prisma.emailOtp.deleteMany({ where: { id: record.id, consumedAt: null } });
    console.error("OTP email delivery failed:", error.code || "email service unavailable");
    return { sent: false, deliveryFailed: true, record };
  }
}

async function consumeFailedAttempt(record) {
  const attempts = record.attempts + 1;
  await prisma.emailOtp.updateMany({
    where: { id: record.id, consumedAt: null, verifiedAt: null, attempts: record.attempts },
    data: { attempts, ...(attempts >= MAX_OTP_ATTEMPTS ? { consumedAt: new Date() } : {}) },
  });
}

function validPassword(password, email) {
  return typeof password === "string"
    && password.length >= 8
    && password.length <= 128
    && !/\s/.test(password)
    && !password.toLowerCase().includes(email.split("@")[0]);
}

export const requestSignupOtp = async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const email = normalizedEmail(req.body.email);
  const password = req.body.password;
  if (name.length < 2 || name.length > 120) return res.status(400).json({ message: "Name must be between 2 and 120 characters" });
  if (!validator.isEmail(email)) return res.status(400).json({ message: "Enter a valid email address" });
  if (!validPassword(password, email)) return res.status(400).json({ message: "Password must be 8–128 characters, contain no spaces, and not include your email name" });

  try {
    if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
      return res.status(409).json({ message: "An account with this email already exists. Please sign in or reset its password." });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await issueOtp({ email, purpose: "SIGNUP", name, passwordHash, recipientName: name });
    if (result.deliveryFailed) return res.status(503).json({ message: "We could not send the verification email. Check the email configuration and try again." });
    return res.status(202).json({ message: "If this email can be registered, a verification code has been sent.", resendAfterSeconds: result.cooldown || 60 });
  } catch (error) {
    console.error("Signup OTP request failed:", error.code || "internal error");
    return res.status(500).json({ message: "Unable to start email verification" });
  }
};

export const resendSignupOtp = async (req, res) => {
  const email = normalizedEmail(req.body.email);
  if (!validator.isEmail(email)) return res.status(400).json({ message: "Enter a valid email address" });
  try {
    const pending = await prisma.emailOtp.findFirst({
      where: { email, purpose: "SIGNUP", consumedAt: null, verifiedAt: null },
      orderBy: { createdAt: "desc" }, select: { name: true, passwordHash: true },
    });
    if (!pending?.passwordHash) return res.status(400).json({ message: "No pending signup verification was found. Start signup again." });
    const result = await issueOtp({ email, purpose: "SIGNUP", name: pending.name, passwordHash: pending.passwordHash, recipientName: pending.name });
    if (result.deliveryFailed) return res.status(503).json({ message: "We could not send the verification email. Check the email configuration and try again." });
    return res.status(202).json({ message: "A new verification code has been sent if the signup is still pending.", resendAfterSeconds: result.cooldown || 60 });
  } catch (error) {
    console.error("Signup OTP resend failed:", error.code || "internal error");
    return res.status(500).json({ message: "Unable to resend the verification code" });
  }
};

export const verifySignupOtp = async (req, res) => {
  const email = normalizedEmail(req.body.email);
  const code = typeof req.body.code === "string" ? req.body.code.trim() : "";
  if (!validator.isEmail(email) || !/^\d{6}$/.test(code)) return res.status(400).json({ message: "Enter a valid email address and 6-digit code" });
  try {
    const record = await prisma.emailOtp.findFirst({ where: { email, purpose: "SIGNUP", consumedAt: null, verifiedAt: null }, orderBy: { createdAt: "desc" } });
    if (!record || record.expiresAt <= new Date() || record.attempts >= MAX_OTP_ATTEMPTS || !record.passwordHash || !record.name) {
      return res.status(400).json({ message: "The code is invalid or expired. Request a new code and try again." });
    }
    if (!matchesHash(record.codeHash, hashOtp(email, "SIGNUP", code))) {
      await consumeFailedAttempt(record);
      return res.status(400).json({ message: "The code is invalid or expired. Request a new code and try again." });
    }

    try {
      await prisma.$transaction(async (tx) => {
        const claimed = await tx.emailOtp.updateMany({
          where: { id: record.id, consumedAt: null, verifiedAt: null, expiresAt: { gt: new Date() }, attempts: { lt: MAX_OTP_ATTEMPTS } },
          data: { consumedAt: new Date() },
        });
        if (!claimed.count) throw Object.assign(new Error("OTP_ALREADY_USED"), { code: "OTP_ALREADY_USED" });
        await tx.user.create({ data: {
          name: record.name,
          email,
          password: record.passwordHash,
          role: "MEMBER",
          organizationId: null,
          isActive: true,
          emailVerifiedAt: new Date(),
        } });
      }, { isolationLevel: "Serializable" });
      return res.status(201).json({ message: "Email verified. Your MEMBER account is ready; please sign in." });
    } catch (error) {
      if (error.code === "P2002") {
        await prisma.emailOtp.updateMany({ where: { id: record.id, consumedAt: null }, data: { consumedAt: new Date() } });
        return res.status(409).json({ message: "An account with this email already exists. Please sign in or reset its password." });
      }
      if (error.code === "OTP_ALREADY_USED" || error.code === "P2034") return res.status(409).json({ message: "This code was already used or replaced. Request a new code." });
      throw error;
    }
  } catch (error) {
    console.error("Signup OTP verification failed:", error.code || "internal error");
    return res.status(500).json({ message: "Unable to verify the email address" });
  }
};

export const requestPasswordResetOtp = async (req, res) => {
  const email = normalizedEmail(req.body.email);
  if (!validator.isEmail(email)) return res.status(400).json({ message: "Enter a valid email address" });
  const generic = { message: "If an active account exists for that email, a password reset code has been sent.", resendAfterSeconds: 60 };
  try {
    const user = await prisma.user.findUnique({ where: { email }, select: { name: true, isActive: true } });
    const shouldSend = Boolean(user?.isActive);
    const result = await issueOtp({
      email,
      purpose: "PASSWORD_RESET",
      recipientName: user?.name || "there",
      shouldSend,
    });
    return res.status(202).json({ ...generic, resendAfterSeconds: result.cooldown || 60 });
  } catch (error) {
    console.error("Password reset OTP request failed:", error.code || "email service unavailable");
    return res.status(202).json(generic);
  }
};

export const verifyPasswordResetOtp = async (req, res) => {
  const email = normalizedEmail(req.body.email);
  const code = typeof req.body.code === "string" ? req.body.code.trim() : "";
  if (!validator.isEmail(email) || !/^\d{6}$/.test(code)) return res.status(400).json({ message: "Enter a valid email address and 6-digit code" });
  try {
    const record = await prisma.emailOtp.findFirst({ where: { email, purpose: "PASSWORD_RESET", consumedAt: null, verifiedAt: null }, orderBy: { createdAt: "desc" } });
    if (!record || record.expiresAt <= new Date() || record.attempts >= MAX_OTP_ATTEMPTS) {
      return res.status(400).json({ message: "The code is invalid or expired. Request a new code and try again." });
    }
    if (!matchesHash(record.codeHash, hashOtp(email, "PASSWORD_RESET", code))) {
      await consumeFailedAttempt(record);
      return res.status(400).json({ message: "The code is invalid or expired. Request a new code and try again." });
    }

    const resetToken = randomBytes(32).toString("base64url");
    const verifiedAt = new Date();
    const changed = await prisma.emailOtp.updateMany({
      where: { id: record.id, consumedAt: null, verifiedAt: null, expiresAt: { gt: verifiedAt }, attempts: { lt: MAX_OTP_ATTEMPTS } },
      data: { verifiedAt, challengeHash: hashChallenge(resetToken), challengeExpiresAt: new Date(verifiedAt.getTime() + RESET_CHALLENGE_TTL_MS) },
    });
    if (!changed.count) return res.status(409).json({ message: "This code was already used or replaced. Request a new code." });
    return res.json({ message: "Code verified. Choose a new password.", resetToken });
  } catch (error) {
    console.error("Password reset OTP verification failed:", error.code || "internal error");
    return res.status(500).json({ message: "Unable to verify the code" });
  }
};

export const completePasswordReset = async (req, res) => {
  const email = normalizedEmail(req.body.email);
  const resetToken = typeof req.body.resetToken === "string" ? req.body.resetToken : "";
  const password = req.body.newPassword;
  const confirmPassword = req.body.confirmPassword;
  if (!validator.isEmail(email) || resetToken.length < 40) return res.status(400).json({ message: "Your verification session is invalid. Request another code." });
  if (password !== confirmPassword) return res.status(400).json({ message: "Passwords do not match" });
  if (!validPassword(password, email)) return res.status(400).json({ message: "Password must be 8–128 characters, contain no spaces, and not include your email name" });

  try {
    const record = await prisma.emailOtp.findFirst({
      where: { email, purpose: "PASSWORD_RESET", consumedAt: null, verifiedAt: { not: null }, challengeExpiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });
    if (!record || !matchesHash(record.challengeHash, hashChallenge(resetToken))) {
      return res.status(400).json({ message: "Your verification session is invalid or expired. Request another code." });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.$transaction(async (tx) => {
      const claimed = await tx.emailOtp.updateMany({
        where: { id: record.id, challengeHash: record.challengeHash, consumedAt: null, verifiedAt: { not: null }, challengeExpiresAt: { gt: new Date() } },
        data: { consumedAt: new Date(), challengeHash: null },
      });
      if (!claimed.count) throw Object.assign(new Error("RESET_CHALLENGE_ALREADY_USED"), { code: "RESET_CHALLENGE_ALREADY_USED" });
      const user = await tx.user.findUnique({ where: { email }, select: { id: true } });
      if (!user) throw Object.assign(new Error("ACCOUNT_NOT_FOUND"), { code: "ACCOUNT_NOT_FOUND" });
      await tx.user.update({ where: { id: user.id }, data: { password: passwordHash } });
    }, { isolationLevel: "Serializable" });
    return res.json({ message: "Password reset successfully. Please sign in with your new password." });
  } catch (error) {
    if (error.code === "RESET_CHALLENGE_ALREADY_USED") return res.status(409).json({ message: "This password reset session has already been used. Request another code." });
    console.error("Password reset completion failed:", error.code || "internal error");
    return res.status(500).json({ message: "Unable to reset the password" });
  }
};
