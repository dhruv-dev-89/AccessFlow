import cron from "node-cron";
import prisma from "../lib/prisma.js";
import { createLogs } from "../controllers/auditlogs.controllers.js";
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
            await prisma.accessRequest.update({
                where: {
                    id: grant.accessRequestId
                },
                data: {
                    status: "EXPIRED"
                }
            });

            await createLogs(
                grant.userId,
                "ACCESS_EXPIRED",
                grant.accessRequestId,
                grant.resourceId
            );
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
