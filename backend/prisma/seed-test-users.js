import "dotenv/config";
import bcrypt from "bcrypt";
import prisma from "../src/lib/prisma.js";

const required = [
  "SEED_ORGANIZATION_NAME",
  "SEED_SUPER_ADMIN_NAME", "SEED_SUPER_ADMIN_EMAIL", "SEED_SUPER_ADMIN_PASSWORD",
  "SEED_ADMIN_NAME", "SEED_ADMIN_EMAIL", "SEED_ADMIN_PASSWORD",
  "SEED_APPROVER_NAME", "SEED_APPROVER_EMAIL", "SEED_APPROVER_PASSWORD",
  "SEED_MEMBER_NAME", "SEED_MEMBER_EMAIL", "SEED_MEMBER_PASSWORD",
];

if (process.env.NODE_ENV === "production" || process.env.ACCESSFLOW_ALLOW_TEST_SEED !== "1") {
  throw new Error("Refusing to seed. Use only a local test database and set ACCESSFLOW_ALLOW_TEST_SEED=1.");
}
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL must point to your local test database.");
const database = new URL(process.env.DATABASE_URL);
if (!["localhost", "127.0.0.1", "::1"].includes(database.hostname)) throw new Error("Refusing to seed a non-local database.");
const missing = required.filter((key) => !process.env[key]);
if (missing.length) throw new Error(`Missing test seed settings: ${missing.join(", ")}`);
for (const key of required.filter((name) => name.endsWith("_PASSWORD"))) {
  if (process.env[key].length < 12) throw new Error(`${key} must be at least 12 characters.`);
}

try {
  const organization = await prisma.organization.findFirst({ where: { name: process.env.SEED_ORGANIZATION_NAME } })
    || await prisma.organization.create({ data: { name: process.env.SEED_ORGANIZATION_NAME } });
  const accounts = [
    { prefix: "SEED_SUPER_ADMIN", role: "SUPER_ADMIN", organizationId: null },
    { prefix: "SEED_ADMIN", role: "ADMIN", organizationId: organization.id },
    { prefix: "SEED_APPROVER", role: "APPROVER", organizationId: organization.id },
    { prefix: "SEED_MEMBER", role: "MEMBER", organizationId: organization.id },
  ];
  for (const account of accounts) {
    const email = process.env[`${account.prefix}_EMAIL`].trim().toLowerCase();
    const password = await bcrypt.hash(process.env[`${account.prefix}_PASSWORD`], 12);
    await prisma.user.upsert({
      where: { email },
      create: { name: process.env[`${account.prefix}_NAME`].trim(), email, password, role: account.role, organizationId: account.organizationId, isActive: true, emailVerifiedAt: new Date() },
      update: { name: process.env[`${account.prefix}_NAME`].trim(), password, role: account.role, organizationId: account.organizationId, isActive: true, emailVerifiedAt: new Date() },
    });
  }
  console.log("Local test organization and four role accounts are ready. Credentials were not printed.");
} finally {
  await prisma.$disconnect();
}
