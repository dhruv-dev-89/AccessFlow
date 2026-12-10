import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import bcrypt from "bcrypt";
import validator from "validator";
import prisma from "../src/lib/prisma.js";

const PASSWORD_MIN_LENGTH = 14;

async function ask(question) {
  const terminal = createInterface({ input: stdin, output: stdout });
  try {
    return (await terminal.question(question)).trim();
  } finally {
    terminal.close();
  }
}

function askSecret(question) {
  if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
    return Promise.reject(new Error("Run this script in an interactive PowerShell terminal so the password can be entered without echo."));
  }

  return new Promise((resolve, reject) => {
    let value = "";
    const wasRaw = stdin.isRaw;
    const finish = (error) => {
      stdin.off("data", onData);
      stdin.setRawMode(wasRaw);
      stdin.pause();
      stdout.write("\n");
      if (error) reject(error);
      else resolve(value);
    };
    const onData = (chunk) => {
      for (const character of String(chunk)) {
        if (character === "\u0003") return finish(new Error("Cancelled."));
        if (character === "\r" || character === "\n") return finish();
        if (character === "\u007f" || character === "\b") {
          if (value.length) {
            value = value.slice(0, -1);
            stdout.write("\b \b");
          }
          continue;
        }
        if (character >= " ") {
          value += character;
          stdout.write("*");
        }
      }
    };

    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    stdin.on("data", onData);
  });
}

function validatePassword(password) {
  return password.length >= PASSWORD_MIN_LENGTH
    && /[a-z]/.test(password)
    && /[A-Z]/.test(password)
    && /\d/.test(password)
    && /[^A-Za-z0-9]/.test(password)
    && !/\s/.test(password);
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing. Configure the backend environment first.");
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing. Configure the backend environment first.");

  stdout.write("AccessFlow SUPER_ADMIN provisioning (manual, interactive)\n\n");
  const name = await ask("Full name: ");
  const email = (await ask("Email address: ")).toLowerCase();
  if (name.length < 2) throw new Error("Full name must be at least 2 characters.");
  if (!validator.isEmail(email)) throw new Error("Enter a valid email address.");

  const password = await askSecret(`New password (hidden, at least ${PASSWORD_MIN_LENGTH} characters): `);
  const confirmation = await askSecret("Confirm password: ");
  if (password !== confirmation) throw new Error("The passwords do not match.");
  if (!validatePassword(password)) {
    throw new Error(`Use at least ${PASSWORD_MIN_LENGTH} characters with upper-case, lower-case, number, and symbol characters, and no spaces.`);
  }
  if (password.toLowerCase().includes(email.split("@")[0])) {
    throw new Error("The password must not contain the email name.");
  }

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, role: true, organizationId: true, isActive: true },
  });
  if (existing?.role === "SUPER_ADMIN") {
    throw new Error("This email already belongs to a SUPER_ADMIN. No account was changed.");
  }
  if (existing && !existing.isActive) {
    throw new Error("This account is inactive. No account was changed; reactivate it through the normal account-management process first.");
  }

  if (existing) {
    stdout.write("\nEXISTING ACCOUNT CONFIRMATION REQUIRED\n");
    stdout.write(`Account: ${existing.name} <${existing.email}>\n`);
    stdout.write(`Current role: ${existing.role}; current organization ID: ${existing.organizationId ?? "none"}\n`);
    stdout.write("Confirming will replace this account's password, set its role to SUPER_ADMIN, and detach it from its organization.\n");
    const expected = `PROMOTE ${email}`;
    const typed = await ask(`Type exactly \"${expected}\" to continue: `);
    if (typed !== expected) throw new Error("Confirmation did not match. No account was changed.");
  } else {
    const typed = await ask(`Create a new SUPER_ADMIN account for ${email}? Type CREATE to continue: `);
    if (typed !== "CREATE") throw new Error("Confirmation did not match. No account was created.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  if (!existing) {
    await prisma.user.create({
      data: { name, email, password: hashedPassword, role: "SUPER_ADMIN", organizationId: null, isActive: true, emailVerifiedAt: new Date() },
    });
    stdout.write(`Created SUPER_ADMIN account for ${email}. Sign in through the normal AccessFlow login page.\n`);
    return;
  }

  const changed = await prisma.user.updateMany({
    where: {
      id: existing.id,
      email: existing.email,
      role: existing.role,
      organizationId: existing.organizationId,
      isActive: true,
    },
    data: { password: hashedPassword, role: "SUPER_ADMIN", organizationId: null, emailVerifiedAt: new Date() },
  });
  if (!changed.count) throw new Error("The account changed while confirmation was in progress. No update was made; review it and run the script again if appropriate.");
  stdout.write(`Promoted the explicitly confirmed account ${email} to SUPER_ADMIN. Sign in through the normal AccessFlow login page.\n`);
}

try {
  await main();
} catch (error) {
  console.error(`SUPER_ADMIN provisioning stopped: ${error.message}`);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
