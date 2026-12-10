import prisma from "../lib/prisma.js";

async function notifyOrganizationReviewers(tx, request, actorId, title, message) {
    const reviewers = await tx.user.findMany({
        where: {
            organizationId: request.resource.organizationId,
            isActive: true,
            role: request.requestedBy.role === "APPROVER" ? "ADMIN" : { in: ["ADMIN", "APPROVER"] },
            id: { not: actorId },
        },
        select: { id: true },
    });
    if (reviewers.length) await tx.notification.createMany({
        data: reviewers.map(({ id }) => ({ userId: id, accessRequestId: request.id, title, message })),
    });
}

const approveRequest = async (req, res) => {
    const actorId = req.user.id;
    const accessRequestId = Number(req.params.id);
    if (!Number.isSafeInteger(accessRequestId) || accessRequestId <= 0) return res.status(400).json({ message: "Invalid access request ID" });
    try {
        const result = await prisma.$transaction(async (tx) => {
            const request = await tx.accessRequest.findFirst({
                where: { id: accessRequestId, status: "PENDING", resource: { organizationId: req.user.organizationId } },
                include: { resource: { select: { organizationId: true, name: true } }, requestedBy: { select: { id: true, name: true, role: true } } },
            });
            if (!request) throw Object.assign(new Error("Pending request not found or already handled"), { statusCode: 409 });
            if (request.requestedById === actorId) throw Object.assign(new Error("You cannot approve your own request"), { statusCode: 403 });
            if (req.user.role === "APPROVER" && (request.requestedBy.role !== "MEMBER" || request.approverId !== actorId)) {
                throw Object.assign(new Error("This request can only be reviewed by its assigned approver or an administrator"), { statusCode: 403 });
            }
            const claimed = await tx.accessRequest.updateMany({ where: { id: accessRequestId, status: "PENDING" }, data: { status: "APPROVED" } });
            if (!claimed.count) throw Object.assign(new Error("This request has already been handled"), { statusCode: 409 });
            const approval = await tx.approval.create({ data: {
                decision: "APPROVED", comment: req.body.comment || null, accessRequestId, approvedById: actorId,
            } });
            await notifyOrganizationReviewers(tx, request, actorId, "Access request approved", `${request.resource.name} was approved and is waiting for an administrator to grant access.`);
            await tx.notification.create({ data: {
                userId: request.requestedBy.id, accessRequestId, title: "Access request approved",
                message: `${request.resource.name} was approved. An administrator will grant the access.`,
            } });
            await tx.auditLog.create({ data: {
                userId: actorId, targetUserId: request.requestedBy.id, organizationId: request.resource.organizationId,
                action: "ACCESS_APPROVED", accessRequestId, resourceId: request.resourceId,
                details: { comment: req.body.comment || null },
            } });
            return { approval };
        });
        return res.status(201).json({ approveRequestStatus: result.approval, accessGranted: null, grantPending: true });
    } catch (error) {
        if (error.statusCode) return res.status(error.statusCode).json({ message: error.message });
        if (error.code === "P2002") return res.status(409).json({ message: "This request has already been reviewed" });
        console.error("Failed to approve access request:", error.message);
        return res.status(500).json({ message: "Failed to approve access request" });
    }
};

const rejectRequest = async (req, res) => {
    const rejectorId = req.user.id;
    const accessRequestId = Number(req.params.id);
    if (!Number.isSafeInteger(accessRequestId) || accessRequestId <= 0) return res.status(400).json({ message: "Invalid access request ID" });
    try {
        const rejection = await prisma.$transaction(async (tx) => {
            const request = await tx.accessRequest.findFirst({
                where: { id: accessRequestId, status: "PENDING", resource: { organizationId: req.user.organizationId } },
                include: { resource: { select: { organizationId: true, name: true } }, requestedBy: { select: { id: true, role: true } } },
            });
            if (!request) throw Object.assign(new Error("Pending request not found or already handled"), { statusCode: 409 });
            if (request.requestedById === rejectorId) throw Object.assign(new Error("You cannot reject your own request"), { statusCode: 403 });
            if (req.user.role === "APPROVER" && (request.requestedBy.role !== "MEMBER" || request.approverId !== rejectorId)) {
                throw Object.assign(new Error("This request can only be reviewed by its assigned approver or an administrator"), { statusCode: 403 });
            }
            const claimed = await tx.accessRequest.updateMany({ where: { id: accessRequestId, status: "PENDING" }, data: { status: "REJECTED" } });
            if (!claimed.count) throw Object.assign(new Error("This request has already been handled"), { statusCode: 409 });
            const approval = await tx.approval.create({ data: {
                decision: "REJECTED", comment: req.body.comment || null, accessRequestId, approvedById: rejectorId,
            } });
            await notifyOrganizationReviewers(tx, request, rejectorId, "Access request rejected", `${request.resource.name} was rejected by an organization reviewer.`);
            await tx.notification.create({ data: { userId: request.requestedBy.id, accessRequestId, title: "Access request rejected", message: `${request.resource.name} access request was rejected.` } });
            await tx.auditLog.create({ data: {
                userId: rejectorId, targetUserId: request.requestedBy.id, organizationId: request.resource.organizationId,
                action: "ACCESS_REJECTED", accessRequestId, resourceId: request.resourceId,
                details: { comment: req.body.comment || null },
            } });
            return approval;
        });
        return res.status(201).json({ rejectedRequestStatus: rejection });
    } catch (error) {
        if (error.statusCode) return res.status(error.statusCode).json({ message: error.message });
        if (error.code === "P2002") return res.status(409).json({ message: "This request has already been reviewed" });
        console.error("Failed to reject access request:", error.message);
        return res.status(500).json({ message: "Failed to reject access request" });
    }
};

export { approveRequest, rejectRequest };
