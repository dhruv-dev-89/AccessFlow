import prisma from "../lib/prisma.js";
import { addRepositoryCollaborator, removeRepositoryCollaborator } from "../services/github.service.js";


const accessGrant=async (req,res)=>{
    try {
        const {accessRequestId,expiresAt}=req.body;

        const expiryDate=new Date(expiresAt);

        if(isNaN(expiryDate.getTime())){
            return res.status(400).json({
                message:"invalid Expiry Date"
            });
        }

        if (expiryDate.getTime() <= new Date().getTime()) {
            return res.status(400).json({
                message: "Expiry date and time must be in future"
            });
        }
        const durationMs = expiryDate.getTime() - Date.now();
        if (durationMs < 2 * 60 * 60 * 1000 || durationMs > 30 * 24 * 60 * 60 * 1000) {
            return res.status(400).json({
                message: "Access duration must be between 2 hours and 30 days"
            });
        }

        const request = await prisma.accessRequest.findFirst({
            where: {
                id: Number(accessRequestId),
                status: "APPROVED",
                resource: {
                    organizationId: req.user.organizationId
                }
            },
            include: { requestedBy: true, resource: true }
        });

        if (!request) {
            return res.status(400).json({
                message: "Access request is not approved"
            });
        }

        const existingGrant = await prisma.accessGrant.findUnique({
            where: {
                accessRequestId: Number(accessRequestId)
            }
        });

        if (existingGrant) {
            return res.status(400).json({
                message: "Access has already been granted for this request"
            });
        }

        const githubResource = request.resource.provider === "GITHUB";
        if (githubResource && !request.requestedBy?.githubLogin) {
            return res.status(409).json({ message: "The requesting member must add their GitHub username before access can be granted" });
        }

        let integration;
        if (githubResource) {
            integration = await prisma.integration.findFirst({ where: { id: request.resource.integrationId, organizationId: req.user.organizationId, provider: "GITHUB" } });
            if (!integration) return res.status(409).json({ message: "The repository is no longer attached to this organization" });
            if (integration.status !== "ACTIVE") return res.status(409).json({ message: "GitHub integration is not active; access was not granted" });
        }

        const grantLockAt = new Date();
        const claim = await prisma.accessRequest.updateMany({
            where: { id: request.id, status: "APPROVED", OR: [{ grantingAt: null }, { grantingAt: { lt: new Date(Date.now() - 10 * 60 * 1000) } }] },
            data: { grantingAt: grantLockAt },
        });
        if (!claim.count) return res.status(409).json({ message: "This request is already being granted" });

        let invitationCreated = false;
        if (githubResource) {
            try {
                const result = await addRepositoryCollaborator({ integration, repository: request.resource, username: request.requestedBy.githubLogin });
                invitationCreated = result.invitationCreated;
            } catch (error) {
                await prisma.accessRequest.updateMany({ where: { id: request.id, grantingAt: grantLockAt }, data: { grantingAt: null } });
                console.error("GitHub collaborator grant failed:", error.message);
                return res.status(error.status === 404 ? 404 : 502).json({ message: "GitHub access could not be granted; the AccessFlow grant was not recorded" });
            }
        }

        let accessGranted;
        try {
            accessGranted = await prisma.$transaction(async (tx) => {
                const stillApproved = await tx.accessRequest.findFirst({ where: { id: request.id, status: "APPROVED", grantingAt: grantLockAt, accessGrant: null }, select: { id: true } });
                if (!stillApproved) throw Object.assign(new Error("This request has already been granted"), { statusCode: 409 });
                const grant = await tx.accessGrant.create({
                    data: { userId: request.requestedById, resourceId: request.resourceId, accessRequestId: request.id, expiresAt: expiryDate, githubLoginAtGrant: githubResource ? request.requestedBy.githubLogin : null }
                });
                await tx.accessRequest.update({ where: { id: request.id }, data: { grantingAt: null } });
                await tx.notification.create({ data: { userId: request.requestedById, accessRequestId: request.id, title: "Access granted", message: `${request.resource.name} access has been granted.` } });
                await tx.auditLog.create({ data: {
                    userId: req.user.id, targetUserId: request.requestedById, organizationId: req.user.organizationId,
                    action: "ACCESS_GRANTED", accessRequestId: request.id, resourceId: request.resourceId,
                    details: { expiresAt: expiryDate.toISOString() },
                } });
                return grant;
            });
        } catch (error) {
            if (invitationCreated) {
                try { await removeRepositoryCollaborator({ integration, repository: request.resource, username: request.requestedBy.githubLogin }); }
                catch (cleanupError) { console.error("GitHub invitation cleanup after grant persistence failure:", cleanupError.message); }
            }
            await prisma.accessRequest.updateMany({ where: { id: request.id, grantingAt: grantLockAt }, data: { grantingAt: null } });
            if (error.statusCode === 409 || error.code === "P2002") return res.status(409).json({ message: "This request has already been granted" });
            throw error;
        }

        res.status(201).json({accessGranted});
    } catch (error) {
        res.status(500).json({
            message:"failed to grant access",
            error:error.message
        })
    }
}


const getAccessGrantById=async (req,res)=>{
    try {
        const grantId=req.params.id;

        const accessGrant=await prisma.accessGrant.findFirst({
            where:{
                id:Number(grantId),
                userId: req.user.id
            }
        })

        if (!accessGrant) {
            return res.status(404).json({
                message: "Access grant not found"
            });
        }

        res.status(200).json({accessGrant})
    } catch (error) {
        res.status(500).json({
            message:"failed to fetch access grant",
            error:error.message
        })
    }
}


const getAllAccessGrant=async (req,res)=>{
    try {

        const accessgrant = await prisma.accessGrant.findMany({
            where: {
                revokedAt: null,
                expiresAt: { gt: new Date() },
                user: {
                    organizationId: req.user.organizationId
                },
                resource: { organizationId: req.user.organizationId },
            },
            include: { user: { select: { name: true, email: true } }, resource: { select: { name: true, provider: true } }, accessRequest: true }
        });

        res.status(200).json({accessgrant});
    } catch (error) {
        res.status(500).json({
            message:"failed to fetch access grant",
            error:error.message
        })
    }
}

const getMyAccessGrants = async (req, res) => {
    try {
        const accessGrants = await prisma.accessGrant.findMany({
            where: { userId: req.user.id },
            include: { resource: { select: { id: true, name: true, provider: true, externalUrl: true } }, accessRequest: { select: { reason: true, status: true } } },
            orderBy: { grantedAt: "desc" }
        });
        return res.json({ accessGrants });
    } catch (error) { return res.status(500).json({ message: "Failed to fetch your access grants" }); }
}


const revokeAccessGrant=async (req,res)=>{
    try {
        const id=req.params.id;

        const grant = await prisma.accessGrant.findFirst({
            where: {
                id: Number(id),
                user: {
                    organizationId: req.user.organizationId
                },
                resource: { organizationId: req.user.organizationId }
            },
            include: { resource: true, user: true }
        });

        if (!grant) {
            return res.status(404).json({
                message: "Access grant not found"
            });
        }

        if (grant.revokedAt) {
            return res.status(400).json({
                message: "Access grant is already revoked"
            });
        }
        
        let integration;
        if (grant.resource.provider === "GITHUB") {
            integration = await prisma.integration.findFirst({ where: { id: grant.resource.integrationId, organizationId: req.user.organizationId, provider: "GITHUB" } });
            if (!integration || !(grant.githubLoginAtGrant || grant.user.githubLogin)) return res.status(409).json({ message: "GitHub integration or member GitHub identity is unavailable; grant remains active" });
            try {
                await removeRepositoryCollaborator({ integration, repository: grant.resource, username: grant.githubLoginAtGrant || grant.user.githubLogin });
            } catch (error) {
                console.error("GitHub collaborator revoke failed:", error.message);
                return res.status(error.status === 404 ? 404 : 502).json({ message: "GitHub access could not be removed; grant remains active" });
            }
        }

        let revokedGrant;
        try {
            revokedGrant = await prisma.$transaction(async (tx) => {
                const now = new Date();
                const result = await tx.accessGrant.update({ where: { id: Number(id), revokedAt: null }, data: { revokedAt: now } });
                await tx.accessRequest.update({ where: { id: result.accessRequestId }, data: { status: "REVOKED" } });
                await tx.auditLog.create({ data: {
                    userId: req.user.id, targetUserId: result.userId, organizationId: req.user.organizationId,
                    action: "ACCESS_REVOKED", accessRequestId: result.accessRequestId, resourceId: result.resourceId,
                    details: { expiresAt: grant.expiresAt.toISOString() },
                } });
                return result;
            });
        } catch (databaseError) {
            if (grant.resource.provider === "GITHUB" && integration) {
                try { await addRepositoryCollaborator({ integration, repository: grant.resource, username: grant.githubLoginAtGrant || grant.user.githubLogin }); }
                catch (compensationError) { console.error("Could not restore GitHub access after revoke persistence failed:", compensationError.message); }
            }
            throw databaseError;
        }
        
        res.status(200).json({revokedGrant});
    } catch (error) {

        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Access grant not found"
            });
        }

        res.status(500).json({
            message:"Failed to revoke request",
            error:error.message
        })
    }
}


export {accessGrant,getAccessGrantById,getAllAccessGrant,getMyAccessGrants,revokeAccessGrant};
