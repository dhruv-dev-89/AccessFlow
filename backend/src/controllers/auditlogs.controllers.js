import prisma from "../lib/prisma.js";

const AUDIT_ACTIONS = [
    "ACCESS_REQUESTED", "ACCESS_APPROVED", "ACCESS_REJECTED", "ACCESS_GRANTED", "ACCESS_REVOKED", "ACCESS_EXPIRED", "ACCESS_CANCELLED",
    "GITHUB_INTEGRATION_CONNECTED", "GITHUB_INTEGRATION_DISCONNECTED", "GITHUB_REPOSITORIES_SYNCED",
    "MEMBER_ADDED", "MEMBER_REMOVED", "MEMBER_ACTIVATED", "MEMBER_DEACTIVATED", "APPROVER_ASSIGNED", "APPROVER_REMOVED", "APPROVER_ACTIVATED", "APPROVER_DEACTIVATED",
    "ORGANIZATION_CONTACT_UPDATED", "ORGANIZATION_DEACTIVATED", "ORGANIZATION_CREATED", "RESOURCE_CREATED", "RESOURCE_UPDATED", "RESOURCE_REMOVED",
];

const createLogs = async (userId, action, accessRequestId, resourceId, context = {}) => {
    const parsedRequestId = Number(accessRequestId);
    const parsedResourceId = Number(resourceId);
    let organizationId = Number(context.organizationId) || null;
    if (!organizationId && Number.isInteger(parsedRequestId) && parsedRequestId > 0) {
        const request = await prisma.accessRequest.findUnique({ where: { id: parsedRequestId }, select: { resource: { select: { organizationId: true } } } });
        organizationId = request?.resource.organizationId || null;
    }
    if (!organizationId && Number.isInteger(parsedResourceId) && parsedResourceId > 0) {
        const resource = await prisma.resource.findUnique({ where: { id: parsedResourceId }, select: { organizationId: true } });
        organizationId = resource?.organizationId || null;
    }
    if (!organizationId && userId) {
        const actor = await prisma.user.findUnique({ where: { id: Number(userId) }, select: { organizationId: true } });
        organizationId = actor?.organizationId || null;
    }
    const details = context.details && typeof context.details === "object" ? context.details : undefined;
    return prisma.auditLog.create({
        data: {
            userId: Number.isInteger(Number(userId)) && Number(userId) > 0 ? Number(userId) : null,
            action,
            ...(Number.isInteger(parsedRequestId) && parsedRequestId > 0 ? { accessRequestId: parsedRequestId } : {}),
            ...(Number.isInteger(parsedResourceId) && parsedResourceId > 0 ? { resourceId: parsedResourceId } : {}),
            ...(Number(context.targetUserId) > 0 ? { targetUserId: Number(context.targetUserId) } : {}),
            ...(organizationId ? { organizationId } : {}),
            ...(details ? { details } : {}),
        },
    });
};

const getAllAuditLogs = async (req, res) => {
    const organizationId = req.user.organizationId;
    if (!organizationId) return res.status(400).json({ message: "Administrator must belong to an organization" });
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const search = String(req.query.search || "").trim();
    const action = String(req.query.action || "").trim();
    if (action && !AUDIT_ACTIONS.includes(action)) return res.status(400).json({ message: "Invalid audit action filter" });
    const since = req.query.since ? new Date(req.query.since) : null;
    const until = req.query.until ? new Date(req.query.until) : null;
    if ((since && Number.isNaN(since.getTime())) || (until && Number.isNaN(until.getTime()))) return res.status(400).json({ message: "Invalid audit date filter" });
    const where = {
        organizationId,
        ...(action ? { action } : {}),
        ...(since || until ? { createdAt: { ...(since ? { gte: since } : {}), ...(until ? { lte: until } : {}) } } : {}),
        ...(search ? { OR: [
            { action: { contains: search, mode: "insensitive" } },
            { user: { name: { contains: search, mode: "insensitive" } } },
            { user: { email: { contains: search, mode: "insensitive" } } },
            { targetUser: { name: { contains: search, mode: "insensitive" } } },
            { targetUser: { email: { contains: search, mode: "insensitive" } } },
            { resource: { name: { contains: search, mode: "insensitive" } } },
        ] } : {}),
    };
    try {
        const [total, auditLogs] = await Promise.all([
            prisma.auditLog.count({ where }),
            prisma.auditLog.findMany({
                where,
                include: { user: { select: { id: true, name: true, email: true } }, targetUser: { select: { id: true, name: true, email: true } }, resource: { select: { id: true, name: true, provider: true } } },
                orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize,
            }),
        ]);
        return res.json({ auditLogs, pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } });
    } catch (error) {
        console.error("Organization audit log query failed:", error.message);
        return res.status(500).json({ message: "Failed to fetch audit logs" });
    }
};

const getAuditLogsById = async (req, res) => {
    if (!req.user.organizationId) return res.status(400).json({ message: "Administrator must belong to an organization" });
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid audit log ID" });
    try {
        const auditLog = await prisma.auditLog.findFirst({
            where: { id, organizationId: req.user.organizationId },
            include: { user: { select: { id: true, name: true, email: true } }, targetUser: { select: { id: true, name: true, email: true } }, resource: { select: { id: true, name: true, provider: true } } },
        });
        if (!auditLog) return res.status(404).json({ message: "Audit log not found" });
        return res.json({ auditLog });
    } catch (error) { return res.status(500).json({ message: "Failed to fetch audit log" }); }
};

const getMyAuditLogs = async (req, res) => {
    const userId = req.user.id;
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const action = String(req.query.action || "").trim();
    const search = String(req.query.search || "").trim();
    if (action && !AUDIT_ACTIONS.includes(action)) return res.status(400).json({ message: "Invalid audit action filter" });
    const where = { AND: [
        { OR: [{ userId }, { targetUserId: userId }] },
        ...(action ? [{ action }] : []),
        ...(search ? [{ OR: [
            { action: { contains: search, mode: "insensitive" } },
            { resource: { name: { contains: search, mode: "insensitive" } } },
            { user: { name: { contains: search, mode: "insensitive" } } },
        ] }] : []),
    ] };
    try {
        const [total, auditLogs] = await Promise.all([
            prisma.auditLog.count({ where }),
            prisma.auditLog.findMany({
                where,
                include: { user: { select: { id: true, name: true } }, targetUser: { select: { id: true, name: true } }, resource: { select: { id: true, name: true, provider: true } } },
                orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize,
            }),
        ]);
        return res.json({ auditLogs, pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } });
    } catch (error) {
        console.error("Member audit log query failed:", error.message);
        return res.status(500).json({ message: "Failed to fetch your activity" });
    }
};

export { createLogs, getAllAuditLogs, getAuditLogsById, getMyAuditLogs };
