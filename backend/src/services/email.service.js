import nodemailer from "nodemailer";

let transporter;

function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS || !process.env.SMTP_FROM) {
    throw new Error("SMTP is not configured");
  }
  if (!transporter) {
    const port = Number(SMTP_PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("SMTP_PORT is invalid");
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  }
  return transporter;
}

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

export async function sendOtpEmail({ email, name, otp, purpose }) {
  const isSignup = purpose === "SIGNUP";
  const title = isSignup ? "Verify your AccessFlow email" : "Reset your AccessFlow password";
  const instruction = isSignup
    ? "Use this verification code to finish creating your AccessFlow account."
    : "Use this code to verify your identity and reset your AccessFlow password.";
  const safeName = escapeHtml(name || "there");
  const text = `Hello ${name || "there"},\n\n${instruction}\n\nYour code is ${otp}. It expires in 5 minutes and can only be used once. If you did not request this, you can ignore this email.`;
  const html = `<!doctype html><html><body style="margin:0;background:#f4f5fb;font-family:Arial,sans-serif;color:#25264e"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 12px"><tr><td align="center"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fff;border:1px solid #e7e8f1;border-radius:18px;overflow:hidden"><tr><td style="padding:26px 32px;background:linear-gradient(110deg,#7164d8,#5143b8);color:#fff;font-size:18px;font-weight:bold">AccessFlow</td></tr><tr><td style="padding:32px"><p style="margin:0 0 12px;color:#7770c8;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase">${isSignup ? "Email verification" : "Password reset"}</p><h1 style="margin:0 0 14px;font-size:24px">${title}</h1><p style="margin:0 0 22px;line-height:1.6;color:#62657d">Hello ${safeName}, ${instruction}</p><div style="padding:18px;text-align:center;background:#f4f3ff;border:1px solid #e4e1ff;border-radius:12px;font-size:32px;font-weight:bold;letter-spacing:9px;color:#5143b8">${otp}</div><p style="margin:16px 0 0;color:#70738a;font-size:14px;line-height:1.6">This code expires in <strong>5 minutes</strong> and can only be used once. If you did not request this, ignore this email.</p><p style="margin:28px 0 0;color:#a0a2b1;font-size:12px">For your security, never share this code with anyone.</p></td></tr></table><p style="margin:16px;color:#9a9cad;font-size:11px">AccessFlow · Secure access management</p></td></tr></table></body></html>`;

  await getTransporter().sendMail({ from: process.env.SMTP_FROM, to: email, subject: title, text, html });
}
