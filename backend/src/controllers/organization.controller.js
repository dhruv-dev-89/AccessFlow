import prisma from "../lib/prisma.js";
import { createLogs } from "./auditlogs.controllers.js";

const createOrganization= async (req,res)=>{

    try {
        const {name}=req.body;
        const companyEmail = typeof req.body.companyEmail === "string" ? req.body.companyEmail.trim().toLowerCase() : "";

        const userId = req.user.id;

        if (!name || name.trim().length < 2) {
            return res.status(400).json({
                message: "Organization name must be at least 2 characters"
            });
        }
        if (companyEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(companyEmail)) return res.status(400).json({ message: "Enter a valid company email" });

        if (req.user.organizationId) {
            return res.status(400).json({
                message: "User already belongs to an organization"
            });
        }

        if (req.user.role !== "MEMBER") {
            return res.status(403).json({ message: "Only an unassigned member account can create its first organization" });
        }

        

        const result=await prisma.$transaction(async(tx)=>{

            const organization= await tx.organization.create({
                data:{
                    name:name.trim(),
                    companyEmail: companyEmail || null,
                }
            })

            await tx.joinRequest.updateMany({
                where: { userId, status: "PENDING" },
                data: { status: "REJECTED" },
            });

            const assigned = await tx.user.updateMany({
                where: { id: userId, organizationId: null, role: "MEMBER" },
                data: { organizationId: organization.id, role: "ADMIN" },
            });
            if (!assigned.count) throw Object.assign(new Error("Your account has already joined an organization or changed roles"), { statusCode: 409 });
            const user = await tx.user.findUnique({ where: { id: userId }, omit: { password: true } });
            return {
                organization,
                user
            };
        })

        await createLogs(userId, "ORGANIZATION_CREATED", null, null, { organizationId: result.organization.id, details: { organizationName: result.organization.name } });

        res.status(200).json({result});
    } catch (error) {
        if (error.statusCode) return res.status(error.statusCode).json({ message: error.message });
        res.status(500).json({
            message:"failed to create organization",
            error:error.message
        })
    }
}

const getAllOrganizations = async (req, res) => {
    try {
        const organizations = await prisma.organization.findMany({
            select: { id: true, name: true, companyEmail: true, isActive: true, createdAt: true },
            orderBy: { createdAt: "desc" },
        });
        return res.json({ organizations });
    } catch (error) { return res.status(500).json({ message: "Failed to fetch organizations" }); }
};

const deactivateSystemOrganization = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid organization ID" });
    try {
        const result = await prisma.organization.updateMany({ where: { id, isActive: true }, data: { isActive: false } });
        if (!result.count) return res.status(404).json({ message: "Active organization not found" });
        await createLogs(req.user.id, "ORGANIZATION_DEACTIVATED", null, null, { organizationId: id });
        return res.json({ message: "Organization deactivated. Its data has been retained." });
    } catch (error) { return res.status(500).json({ message: "Failed to deactivate organization" }); }
};

const updateOrganizationContact = async (req, res) => {
    const companyEmail = typeof req.body.companyEmail === "string" ? req.body.companyEmail.trim().toLowerCase() : "";
    if (!req.user.organizationId) return res.status(400).json({ message: "Administrator must belong to an organization" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(companyEmail)) return res.status(400).json({ message: "Enter a valid company contact email" });
    try {
        const organization = await prisma.organization.update({ where: { id: req.user.organizationId }, data: { companyEmail }, select: { companyEmail: true } });
        await createLogs(req.user.id, "ORGANIZATION_CONTACT_UPDATED", null, null, { organizationId: req.user.organizationId, details: { companyEmail } });
        return res.json({ companyEmail: organization.companyEmail });
    } catch (error) { return res.status(500).json({ message: "Failed to update organization contact email" }); }
};

const getOrganizationContact = async (req, res) => {
    if (!req.user.organizationId) return res.status(400).json({ message: "Administrator must belong to an organization" });
    try {
        const organization = await prisma.organization.findUnique({ where: { id: req.user.organizationId }, select: { companyEmail: true } });
        return res.json({ companyEmail: organization?.companyEmail || "" });
    } catch (error) { return res.status(500).json({ message: "Failed to fetch organization contact email" }); }
};

const getSystemOrganizationById = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid organization ID" });
    try {
        const organization = await prisma.organization.findUnique({
            where: { id },
            include: {
                users: { select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true }, orderBy: { createdAt: "asc" } },
                resources: { select: { id: true, name: true, provider: true, createdAt: true, _count: { select: { accessRequests: true, accessGrants: true } } } },
            },
        });
        if (!organization) return res.status(404).json({ message: "Organization not found" });
        return res.json({ organization });
    } catch (error) { return res.status(500).json({ message: "Failed to fetch organization" }); }
};

const createSystemOrganization = async (req, res) => {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    if (name.length < 2) return res.status(400).json({ message: "Organization name must be at least 2 characters" });
    try {
        const adminEmail = typeof req.body.adminEmail === "string" ? req.body.adminEmail.trim().toLowerCase() : "";
        const result = await prisma.$transaction(async (tx) => {
            const organization = await tx.organization.create({ data: { name } });
            let admin = null;
            if (adminEmail) {
                const candidate = await tx.user.findUnique({ where: { email: adminEmail } });
                if (!candidate || candidate.organizationId || candidate.role === "SUPER_ADMIN" || !candidate.isActive) throw Object.assign(new Error("Admin email must belong to an active, unassigned user"), { statusCode: 400 });
                admin = await tx.user.update({ where: { id: candidate.id }, data: { role: "ADMIN", organizationId: organization.id }, omit: { password: true } });
            }
            return { organization, admin };
        });
        return res.status(201).json(result);
    } catch (error) { return res.status(error.statusCode || 500).json({ message: error.statusCode ? error.message : "Failed to create organization" }); }
};



export {createOrganization,getAllOrganizations,getSystemOrganizationById,createSystemOrganization,deactivateSystemOrganization,updateOrganizationContact,getOrganizationContact}
