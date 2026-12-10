import prisma from "../lib/prisma.js";


const accessRequest = async (req, res) => {
    try {
        const userId = req.user.id;
        const { reason, resourceId } = req.body;

        const parsedResourceId = Number(resourceId);

        if (!Number.isInteger(parsedResourceId) || parsedResourceId <= 0) {
            return res.status(400).json({
                message: "Invalid resource ID"
            });
        }

        if (!req.user.organizationId) {
            return res.status(400).json({
                message: "User must belong to an organization"
            });
        }

        if (!reason || reason.trim().length < 5) {
            return res.status(400).json({
                message: "Reason must be at least 5 characters"
            });
        }

        const resource = await prisma.resource.findFirst({
            where: {
                id: parsedResourceId,
                organizationId: req.user.organizationId
            },
            include: { integration: true }
        });

        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }

        if (resource.provider === "GITHUB" && !req.user.githubLogin?.trim()) {
            return res.status(409).json({ message: "Save your GitHub username before requesting access to a repository" });
        }

        if (resource.provider === "GITHUB" && (resource.integration?.status !== "ACTIVE" || resource.metadata?.removed || resource.metadata?.disconnected)) {
            return res.status(409).json({ message: "This GitHub repository is currently unavailable for new access requests" });
        }

        const activeGrant = await prisma.accessGrant.findFirst({
            where: { userId, resourceId: parsedResourceId, revokedAt: null, expiresAt: { gt: new Date() } },
            select: { id: true },
        });
        if (activeGrant) {
            return res.status(409).json({ message: "You already have active access to this resource" });
        }

        const existingRequest = await prisma.accessRequest.findFirst({
            where: {
                requestedById: userId,
                resourceId: parsedResourceId,
                status: "PENDING"
            }
        });

        if (existingRequest) {
            return res.status(400).json({
                message: "You already have a pending request for this resource"
            });
        }
        
        const accessRequestMade = await prisma.$transaction(async (tx) => {
            const assignedApprover = await tx.user.findFirst({
                where: { organizationId: req.user.organizationId, role: "APPROVER", isActive: true },
                orderBy: { createdAt: "asc" }, select: { id: true },
            });
            const created = await tx.accessRequest.create({ data: {
                reason: reason.trim(), requestedById: Number(userId), resourceId: parsedResourceId, approverId: assignedApprover?.id ?? null,
            } });
            const reviewers = await tx.user.findMany({
                where: {
                    organizationId: req.user.organizationId,
                    isActive: true,
                    role: req.user.role === "APPROVER" ? "ADMIN" : { in: ["ADMIN", "APPROVER"] },
                }, select: { id: true },
            });
            if (reviewers.length) await tx.notification.createMany({
                data: reviewers.map(({ id }) => ({ userId: id, accessRequestId: created.id, title: "New access request", message: `${req.user.name} requested access to ${resource.name}.` })),
            });
            await tx.auditLog.create({ data: {
                userId: Number(userId), targetUserId: Number(userId), organizationId: req.user.organizationId,
                action: "ACCESS_REQUESTED", accessRequestId: created.id, resourceId: parsedResourceId,
                details: { reason: reason.trim(), resourceName: resource.name },
            } });
            return created;
        });

        res.status(201).json({ accessRequestMade });

    } catch (error) {
        res.status(500).json({
            message: "failed to create access-request",
            error: error.message
        });
    }
};


const getAllAccessRequests=async (req,res)=>{
    try {
        const accessRequests=await prisma.accessRequest.findMany({
            where:{
                resource: { organizationId: req.user.organizationId },
                ...(req.user.role === "APPROVER" ? {
                    approverId: req.user.id,
                    requestedBy: { role: "MEMBER" },
                } : {}),
            },
            include: { requestedBy: { select: { id: true, name: true, email: true, githubLogin: true, role: true } }, approver: { select: { id: true, name: true } }, resource: { select: { id: true, name: true, provider: true, resourceType: true, externalUrl: true, metadata: true, integration: { select: { accountType: true } } } }, approval: true, accessGrant: true }
        });

        res.status(200).json({accessRequests});
    } catch (error) {
        res.status(500).json({
            message:"failed to fetch access requests",
            error:error.message
        })
    }
}

const getAccessRequestById=async (req,res)=>{
    try {
        const id=req.params.id;

        const getRequest=await prisma.accessRequest.findFirst({
            where:{
                id:Number(id),
                requestedById: req.user.id,
            }
        })

        if (!getRequest){
            return res.status(404).json({
                message: "Request not found"
            });
        }

        res.status(200).json({getRequest});
    } catch (error) {
        res.status(500).json({
            message:"failed to fetch access request",
            error:error.message
        })

    }
}


const getAllRequestsMadeByUser=async (req,res)=>{
    try {
        const userId=req.user.id;
        
        const requestsMadeByUser=await prisma.accessRequest.findMany({
            where:{
                requestedById:Number(userId)
            },
            include: { resource: { select: { id: true, name: true, provider: true } }, approval: { include: { approvedBy: { select: { name: true } } } }, accessGrant: { select: { expiresAt: true, revokedAt: true } } },
            orderBy: { requestedAt: "desc" }
        });

        res.status(200).json({requestsMadeByUser});
    } catch (error) {
        
        res.status(500).json({
            message:"Failed to fetch access requests made by user",
            error:error.message
        })
    }
}


const deleteRequestMadeByUser=async (req,res)=>{
    try {
        const id=req.params.id;

        const requestId = Number(id);
        const cancelled = await prisma.$transaction(async (tx) => {
            const request = await tx.accessRequest.findFirst({ where: { id: requestId, status: "PENDING", requestedById: req.user.id }, include: { resource: { select: { id: true, organizationId: true } } } });
            if (!request) return false;
            await tx.accessRequest.update({ where: { id: requestId }, data: { status: "CANCELLED" } });
            await tx.auditLog.create({ data: {
                userId: req.user.id, targetUserId: req.user.id, organizationId: request.resource.organizationId,
                action: "ACCESS_CANCELLED", accessRequestId: requestId, resourceId: request.resource.id,
                details: { reason: "Cancelled by requester" },
            } });
            return true;
        });

        if (!cancelled) {
            return res.status(404).json({
                message: "Pending request not found"
            });
        }

        res.status(200).json({
            message: "Access request cancelled successfully"
        });
        
    } catch (error) {
        res.status(500).json({
            message:"Failed to deleted request",
            error:error.message
        })
    }
}


export {accessRequest,getAllAccessRequests,getAccessRequestById,getAllRequestsMadeByUser,deleteRequestMadeByUser}
