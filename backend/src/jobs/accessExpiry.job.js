import cron from "node-cron";
import prisma from "../lib/prisma.js";
import { removeRepositoryCollaborator } from "../services/github.service.js";


let expirationInProgress = false;

const expireGrants=async ()=>{
    if (expirationInProgress) return;
    expirationInProgress = true;
    try {
        const currentTime = new Date();
        const expiredGrants=await prisma.accessGrant.findMany({
            where:{
                expiresAt:{
                    lt: currentTime
                },
                revokedAt:null,
                accessRequest: { status: { not: "EXPIRED" } }
            },
            include: { resource: true, user: true }
        })

        for (const grant of expiredGrants) {
            if (grant.resource.provider === "GITHUB") {
                const integration = await prisma.integration.findFirst({ where: { id: grant.resource.integrationId, organizationId: grant.user.organizationId, provider: "GITHUB" } });
                if (!integration || !(grant.githubLoginAtGrant || grant.user.githubLogin)) {
                    continue;
                }
                if (integration.status !== "ACTIVE") continue;
                try {
                    await removeRepositoryCollaborator({ integration, repository: grant.resource, username: grant.githubLoginAtGrant || grant.user.githubLogin });
                } catch (error) {
                    console.error("GitHub access expiration failed:", error.message, { grantId: grant.id });
                    continue;
                }
            }
            await prisma.$transaction(async (tx) => {
                const updated = await tx.accessRequest.updateMany({
                    where: { id: grant.accessRequestId, status: { not: "EXPIRED" } },
                    data: { status: "EXPIRED" },
                });
                if (!updated.count) return;
                await tx.auditLog.create({ data: {
                    action: "ACCESS_EXPIRED",
                    targetUserId: grant.userId,
                    organizationId: grant.resource.organizationId,
                    accessRequestId: grant.accessRequestId,
                    resourceId: grant.resourceId,
                    details: { expiresAt: grant.expiresAt.toISOString(), actor: "AccessFlow expiry worker" },
                } });
            });
        }
    }
    catch (error){
        console.error("Failed to expire access grants:", error);
    } finally {
        expirationInProgress = false;
    }
};

expireGrants();
cron.schedule("* * * * *", expireGrants);
