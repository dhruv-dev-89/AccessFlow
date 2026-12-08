import prisma from "../lib/prisma.js";


const createLogs=async (userId,action,accessRequestId,resourceId)=>{

    return await prisma.auditLog.create({
        data:{
            userId:Number(userId),
            action:action,
            accessRequestId:Number(accessRequestId),
            resourceId:Number(resourceId)
        }
    })

}


const getAllAuditLogs=async (req,res)=>{
    if (!req.user.organizationId) return res.status(400).json({ message: "Administrator must belong to an organization" });
    try {
        const auditLogs=await prisma.auditLog.findMany({
            where: {
                user: {
                    organizationId: req.user.organizationId
                }
            },
            include: { user: { select: { name: true, email: true } }, resource: { select: { name: true, provider: true } } },
            orderBy: { createdAt: "desc" }
        });

        res.status(200).json({auditLogs});
    } catch (error) {
        res.status(500).json({
            message:"Failed to fetch Logs",
            error:error.message
        })
    }
}

const getAllSystemAuditLogs = async (_req, res) => {
    try {
        const auditLogs = await prisma.auditLog.findMany({
            include: {
                user: { select: { name: true, email: true, organization: { select: { name: true } } } },
                resource: { select: { name: true, provider: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        return res.json({ auditLogs });
    } catch (error) {
        return res.status(500).json({ message: "Failed to fetch system audit logs" });
    }
};


const getAuditLogsById=async (req,res)=>{
    try {
        if (!req.user.organizationId) return res.status(400).json({ message: "Administrator must belong to an organization" });
        const id=req.params.id;

        const auditLogs=await prisma.auditLog.findFirst({
            where:{
                id:Number(id),
                user: {
                    organizationId: req.user.organizationId
                }
            }
        });

        if (!auditLogs) {
            return res.status(404).json({
                message: "Audit log not found"
            });
        }

        res.status(200).json({auditLogs});
    } catch (error) {
        res.status(500).json({
            message:"Failed to fetch Logs",
            error:error.message
        })
    }
}


export {createLogs,getAllAuditLogs,getAllSystemAuditLogs,getAuditLogsById}
