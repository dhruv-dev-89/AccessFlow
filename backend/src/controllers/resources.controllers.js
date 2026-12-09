import prisma from "../lib/prisma.js";
import { createLogs } from "./auditlogs.controllers.js";

const createResources=async (req,res)=>{

    try{
        if (!req.user.organizationId) return res.status(400).json({ message: "Administrator must belong to an organization" });
        const resourceName=req.body.name;
        const resourceDescription=req.body.description;
        
        if (!resourceName || resourceName.trim().length < 2) {
            return res.status(400).json({
                message: "Resource name must be at least 2 characters"
            });
        }

        const resource=await prisma.resource.create({
            data:{
                name:resourceName,
                description:resourceDescription,
                organizationId:req.user.organizationId
            }
        })

        await createLogs(req.user.id, "RESOURCE_CREATED", null, resource.id, { organizationId: req.user.organizationId, details: { name: resource.name } });

        res.status(201).json({resource})

    }
    catch(error){
        res.status(500).json({
            message:"failed to create resource",
            error:error.message
        })
    }
}

const getResourceById=async (req,res)=>{
    try {
        const resourceId=req.params.id;
        
        const resource=await prisma.resource.findFirst({
            where:{
                id:Number(resourceId),
                organizationId:req.user.organizationId
            }
        })

        if (!resource) {
            return res.status(404).json({
                message: "resource not found"
            });
        }
        
        res.status(200).json({resource})
    } catch (error) {
        res.status(500).json({
            message:"failed to fetch resource",
            error:error.message
        })
    }
}

const getResource=async (req,res)=>{
    if (!req.user.organizationId) return res.status(400).json({ message: "User must belong to an organization" });
    try {
        const resources=await prisma.resource.findMany({
            where:{
                organizationId:req.user.organizationId
            }
        });

        res.status(200).json({resources});
    } catch (error) {
        res.status(500).json({
            message:"Failed to fetch resources",
            error:error.message
        })
    }
}

const getAvailableResources = async (req, res) => {
    if (!req.user.organizationId) return res.status(400).json({ message: "User must belong to an organization" });
    try {
        const resources = await prisma.resource.findMany({
            where: { organizationId: req.user.organizationId },
            include: { integration: { select: { status: true } } },
            orderBy: { name: "asc" }
        });
        const available = resources.filter((resource) => resource.provider !== "GITHUB" || (resource.integration?.status === "ACTIVE" && !resource.metadata?.removed && !resource.metadata?.disconnected));
        return res.status(200).json({ resources: available });
    } catch (error) {
        return res.status(500).json({ message: "Failed to fetch available resources" });
    }
}

const updateResource=async (req,res)=>{
    try {
        if (!req.user.organizationId) return res.status(400).json({ message: "Administrator must belong to an organization" });
        const resourceId=req.params.id;
        const updatedName=req.body.name;
        const updatedDescription=req.body.description;
        

        if (
            updatedName !== undefined &&
            (!updatedName.trim() || updatedName.trim().length < 2)
        ) {
            return res.status(400).json({
                message: "Resource name must be at least 2 characters"
            });
        }

        const resource = await prisma.resource.findFirst({
            where: {
                id: Number(resourceId),
                organizationId: req.user.organizationId
            }
        });

        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }
        const updatedResource=await prisma.resource.update({
            where:{
                id: Number(resourceId)
            },
            data:{
                ...(updatedName!==undefined&&{name:updatedName.trim()}),
                ...(updatedDescription!==undefined&&{description:updatedDescription}),
            }
        })

        await createLogs(req.user.id, "RESOURCE_UPDATED", null, updatedResource.id, { organizationId: req.user.organizationId, details: { name: updatedResource.name } });

        res.status(200).json({updatedResource})
    } catch (error) {
        if(error.code==="P2025"){
            return res.status(404).json({
                message:"resource not found"
            })
        }
        
        res.status(500).json({
            message:"Failed to Update resource",
            error:error.message
        })
    }
}

const deleteResource=async (req,res)=>{

    try {
        if (!req.user.organizationId) return res.status(400).json({ message: "Administrator must belong to an organization" });
        const id=req.params.id;

        const resource = await prisma.resource.findFirst({
            where: {
                id: Number(id),
                organizationId: req.user.organizationId
            }
        });

        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }

        const deletedResource=await prisma.resource.delete({
            where:{
                id:resource.id,
            }
        });

        await createLogs(req.user.id, "RESOURCE_REMOVED", null, null, { organizationId: req.user.organizationId, details: { resourceId: deletedResource.id, name: deletedResource.name } });

        res.status(200).json({deletedResource});
    } catch (error) {
        if(error.code==="P2025"){
            return res.status(404).json({
                message:"Resource not found"
            })
        }
        
        res.status(500).json({
            message:"Failed to delete Resource",
            error:error.message
        });
    }
}

export {createResources,getResourceById,getResource,getAvailableResources,updateResource,deleteResource}
