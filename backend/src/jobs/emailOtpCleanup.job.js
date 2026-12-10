import cron from "node-cron";
import prisma from "../lib/prisma.js";

async function cleanExpiredEmailOtps() {
  try {
    await prisma.emailOtp.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  } catch (error) {
    console.error("Expired email verification cleanup failed:", error.code || "database error");
  }
}

cleanExpiredEmailOtps();
cron.schedule("17 * * * *", cleanExpiredEmailOtps);
