import  prisma from "../lib/prisma.js"
import { createLogs } from "./auditlogs.controllers.js";

const joinOrganization=async (req,res)=>{
    try {
        if (req.user.role !== "MEMBER") return res.status(403).json({ message: "Only member accounts can request to join an organization" });
        const organizationId=req.params.organizationId;
        const userId=req.user.id;

        if (req.user.organizationId) {
            return res.status(400).json({
                message: "User already belongs to an organization"
            });
        }
        const parsedOrganizationId = Number(organizationId);
        if (!Number.isInteger(parsedOrganizationId) || parsedOrganizationId < 1) return res.status(400).json({ message: "Invalid organization ID" });
        
        const organizationCheck=await prisma.organization.findUnique({
            where:{
                id:parsedOrganizationId
            }
        });

        if(!organizationCheck){
            return res.status(404).json({
                message:"Organization not found"
            })
        }

        const existing = await prisma.joinRequest.findFirst({ where: { userId, organizationId: parsedOrganizationId, status: "PENDING" } });
        if (existing) return res.status(409).json({ message: "You already have a pending request for this organization" });

        const joinRequest=await prisma.joinRequest.create({
            data:{
                userId:userId,
                organizationId:parsedOrganizationId,
            }
        })

        res.status(201).json({joinRequest});
    } catch (error) {
        res.status(500).json({
            message:"Failed to Create Join request",
            error:error.message
        })
    }
}

const getAvailableOrganizations = async (req, res) => {
    if (req.user.role !== "MEMBER" || req.user.organizationId) return res.status(403).json({ message: "Only unassigned members can browse organizations to join" });
    try {
        const organizations = await prisma.organization.findMany({
            where: { isActive: true },
            select: { id: true, name: true, _count: { select: { users: true } } },
            orderBy: { name: "asc" },
        });
        return res.json({ organizations });
    } catch (error) { return res.status(500).json({ message: "Failed to fetch organizations" }); }
};

const getMyJoinRequests = async (req, res) => {
    try {
        const joinRequests = await prisma.joinRequest.findMany({
            where: { userId: req.user.id },
            include: { organization: { select: { id: true, name: true } } },
            orderBy: { createdAt: "desc" },
        });
        return res.json({ joinRequests });
    } catch (error) { return res.status(500).json({ message: "Failed to fetch your join requests" }); }
};

const getJoinRequests=async (req,res)=>{
    if (!req.user.organizationId) return res.status(400).json({ message: "Administrator must belong to an organization" });
    try {
        
        const allJoinRequests=await prisma.joinRequest.findMany({
            where:{
                organizationId:req.user.organizationId,
                status: "PENDING",
            },
            include: { user: { select: { id: true, name: true, email: true, createdAt: true } } },
            orderBy: { createdAt: "asc" },
        });

        return res.status(200).json({allJoinRequests});
    } catch (error) {
        res.status(500).json({
            message:"Failed to fetch join requests",
            error:error.message
        })
    }
}

const approveRequest=async (req,res)=>{
    try {
        const joinRequestId=Number(req.params.id);

        const joinRequest = await prisma.joinRequest.findUnique({
            where: {
                id: joinRequestId
            }
        });

         if (!joinRequest) {
            return res.status(404).json({
                message: "Join request not found"
            });
        }

        if (req.user.organizationId !== joinRequest.organizationId) {
            return res.status(403).json({
                message: "You cannot approve this request"
            });
        }

        if (joinRequest.status !== "PENDING") {
            return res.status(400).json({
                message: "Join request is already processed"
            });
        }

        const result=await prisma.$transaction(async(tx)=>{

            const joined = await tx.user.updateMany({
                where: { id: joinRequest.userId, role: "MEMBER", organizationId: null },
                data: { organizationId: joinRequest.organizationId },
            });
            if (!joined.count) throw Object.assign(new Error("This member has already joined an organization or changed roles"), { statusCode: 409 });

            const approved=await tx.joinRequest.update({
                where:{
                    id:joinRequestId
                },
                data:{
                    status:"APPROVED"
                }
            })

            await tx.joinRequest.updateMany({
                where: { userId: joinRequest.userId, status: "PENDING", id: { not: joinRequestId } },
                data: { status: "REJECTED" },
            });

            const user=await tx.user.findUnique({ where: { id: joinRequest.userId }, omit: { password: true } });

            return {approved,user};
        });

        await createLogs(req.user.id, "MEMBER_ADDED", null, null, { organizationId: joinRequest.organizationId, targetUserId: joinRequest.userId, details: { source: "approved join request" } });

        res.status(200).json({result});
    } catch (error) {
        if (error.statusCode) return res.status(error.statusCode).json({ message: error.message });
        res.status(500).json({
            message:"Failed to approve request",
            error:error.message
        })
    }
}


const rejectRequest=async (req,res)=>{
    try {
        const joinRequestId=Number(req.params.id);

        const rejectRequest = await prisma.joinRequest.findUnique({
            where: {
                id: joinRequestId
            }
        });

         if (!rejectRequest) {
            return res.status(404).json({
                message: "Join request not found"
            });
        }

        if (req.user.organizationId !== rejectRequest.organizationId) {
            return res.status(403).json({
                message: "You cannot reject this request"
            });
        }

        if (rejectRequest.status !== "PENDING") {
            return res.status(400).json({
                message: "Join request is already processed"
            });
        }

        const rejected=await prisma.joinRequest.update({
            where:{
                id:joinRequestId
            },
            data:{
                status:"REJECTED"
            }
        })

        res.status(200).json({rejected});
    } catch (error) {
        res.status(500).json({
            message:"Failed to reject request",
            error:error.message
        })
    }
}

export {joinOrganization,getAvailableOrganizations,getMyJoinRequests,getJoinRequests,approveRequest,rejectRequest}
