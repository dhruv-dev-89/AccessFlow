import prisma from "../src/lib/prisma.js";

const email = "accessflow.smoke.20261209@example.com";
const organizationName = "AccessFlow Deployment Check";

try {
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { email }, select: { id: true, organizationId: true } });
    if (!user) return;

    await tx.user.delete({ where: { id: user.id } });
    if (user.organizationId) {
      await tx.organization.deleteMany({ where: { id: user.organizationId, name: organizationName } });
    }
  });
  console.log("Deployment smoke data cleanup completed.");
} finally {
  await prisma.$disconnect();
}
