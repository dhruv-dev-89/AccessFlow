import prisma from "../lib/prisma.js";
import { createLogs } from "./auditlogs.controllers.js";


const approveRequest=async (req,res)=>{
    try {
        const approverId=req.user.id;
        const accessRequestId=req.params.id;
        const comment=req.body.comment;

        
        const checkStatusOfRequest = await prisma.accessRequest.findFirst({
            where: {
                id: Number(accessRequestId),
                status: "PENDING",
                ...(req.user.role === "APPROVER" ? { approverId: approverId } : {}),
                resource:{
                    organizationId: req.user.organizationId
                }
            }
        });

        if (!checkStatusOfRequest) {
            return res.status(404).json({
                message: "Pending request not found"
            });
        }

        const approveRequestStatus=await prisma.$transaction(async (tx)=>{

            const approval=await tx.approval.create({
                data:{
                    decision:"APPROVED",
                    comment:comment,
                    accessRequestId:Number(accessRequestId),
                    approvedById:Number(approverId)
                }
            })

            await tx.accessRequest.update({
                where:{
                    id:Number(accessRequestId),
                },
                data:{
                    status:"APPROVED"
                }
            })

            return approval;
        });
        if(approveRequestStatus){
            await createLogs(
                approverId,
                "ACCESS_APPROVED",
                accessRequestId,
                checkStatusOfRequest.resourceId
            )
        }
        res.status(201).json({approveRequestStatus});
    } catch (error) {
        res.status(500).json({
            message:"Failed to approve access request",
            error:error.message
        })
    }
}


const rejectRequest=async (req,res)=>{
    try {
        const rejectorId=req.user.id;
        const accessRequestId=req.params.id;
        const comment=req.body.comment;

        const checkStatusOfRequest = await prisma.accessRequest.findFirst({
            where: {
                id: Number(accessRequestId),
                status: "PENDING",
                ...(req.user.role === "APPROVER" ? { approverId: rejectorId } : {}),
                resource:{
                    organizationId: req.user.organizationId
                }
            }
        });

        if (!checkStatusOfRequest) {
            return res.status(404).json({
                message: "Pending request not found"
            });
        }


        const rejectedRequestStatus=await prisma.$transaction(async (tx)=>{
            const rejection=await tx.approval.create({
                data:{
                    decision:"REJECTED",
                    comment:comment,
                    accessRequestId:Number(accessRequestId),
                    approvedById:Number(rejectorId)
                }
            })

            await tx.accessRequest.update({
                where:{
                    id:Number(accessRequestId),
                },
                data:{
                    status:"REJECTED"
                }
            })
            return rejection;
        });

        if(rejectedRequestStatus){
            await createLogs(
                rejectorId,
                "ACCESS_REJECTED",
                accessRequestId,
                checkStatusOfRequest.resourceId
            )
        }

        res.status(201).json({rejectedRequestStatus});
    } catch (error) {
        res.status(500).json({
            message:"Failed to reject access request",
            error:error.message
        })
    }
}
export {approveRequest,rejectRequest}
