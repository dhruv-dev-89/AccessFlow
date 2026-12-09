import prisma from "../lib/prisma.js";
import bcrypt from "bcrypt";
import validator from "validator";


// create user function first validate the name,email and then hashed the password then created user and send it in response

const createUser=async (req,res)=>{

    try{
        const {name,email,password}=req.body;

        if(!name||name.trim().length<2){
            return res.status(400).json({
                message:"name must be at least 2 characters"
            })
        }
        if(!validator.isEmail(email)){
            return res.status(400).json({
                message:"invalid email format"
            });
        }
        if(!password||password.trim().length<6){
            return res.status(400).json({
                message:"password must be at least 6 characters"
            })
        }
        const hashedPassword=await bcrypt.hash(password,10);

        const user= await prisma.user.create({
            data:{
            name:name,
            email:email,
            password:hashedPassword,
            },
            omit:{
                password:true
            }
        })

        res.status(201).json({user});
    }
    catch(error){

        if(error.code==="P2002"){  // P2002 error code sent by prisma if any unique constraint got violated
            return res.status(409).json({
                message:"duplicate email found"
            })
        }
        res.status(500).json({
            message:"Failed to create User",
            error: error.message
        });
    }
};

// this function is used to get all users
const getUsers=async (req,res)=>{

    const organizationId=req.user.organizationId;
    if (!organizationId) return res.status(400).json({ message: "Administrator must belong to an organization" });
    try {
        const users=await prisma.user.findMany({
            where:{
                organizationId:organizationId,
                ...(req.query.role && ["ADMIN", "APPROVER", "MEMBER"].includes(req.query.role) ? { role: req.query.role } : {})
            },
            omit:{
                password:true
            }
        })

        res.status(200).json({
            message:"users fetched successfully",
            users
        })

    } catch (error) {
        res.status(500).json({
            message:"failed to fetch users",
        });
    }
}

const getAvailableOrganizationMembers = async (req, res) => {
    if (!req.user.organizationId) return res.status(400).json({ message: "Administrator must belong to an organization" });
    try {
        const users = await prisma.user.findMany({
            where: { organizationId: null, role: "MEMBER", isActive: true },
            select: { id: true, name: true, email: true, createdAt: true },
            orderBy: [{ name: "asc" }, { email: "asc" }],
        });
        return res.json({ users });
    } catch (error) {
        console.error("Available organization members lookup failed:", error.message);
        return res.status(500).json({ message: "Failed to fetch existing member accounts" });
    }
};

const addExistingOrganizationMember = async (req, res) => {
    const id = Number(req.params.id);
    if (!req.user.organizationId) return res.status(400).json({ message: "Administrator must belong to an organization" });
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid user ID" });
    try {
        const user = await prisma.$transaction(async (tx) => {
            const assigned = await tx.user.updateMany({
                where: { id, organizationId: null, role: "MEMBER", isActive: true },
                data: { organizationId: req.user.organizationId },
            });
            if (!assigned.count) throw Object.assign(new Error("This account is no longer available to add"), { statusCode: 409 });

            await tx.joinRequest.updateMany({
                where: { userId: id, status: "PENDING", organizationId: req.user.organizationId },
                data: { status: "APPROVED" },
            });
            await tx.joinRequest.updateMany({
                where: { userId: id, status: "PENDING", organizationId: { not: req.user.organizationId } },
                data: { status: "REJECTED" },
            });
            return tx.user.findUnique({ where: { id }, omit: { password: true } });
        });
        return res.status(200).json({ user, message: "Existing member added to the organization" });
    } catch (error) {
        if (error.statusCode) return res.status(error.statusCode).json({ message: error.message });
        console.error("Adding existing organization member failed:", error.message);
        return res.status(500).json({ message: "Failed to add existing member" });
    }
};

const updateOrganizationUser = async (req, res) => {
    const id = Number(req.params.id);
    const { name, email, password } = req.body;
    if (!req.user.organizationId) return res.status(400).json({ message: "Administrator must belong to an organization" });
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid user ID" });
    if (name !== undefined && (typeof name !== "string" || name.trim().length < 2)) return res.status(400).json({ message: "Name must be at least 2 characters" });
    if (email !== undefined && !validator.isEmail(email)) return res.status(400).json({ message: "Invalid email address" });
    if (password !== undefined && (typeof password !== "string" || password.length < 8)) return res.status(400).json({ message: "Password must be at least 8 characters" });
    try {
        const target = await prisma.user.findFirst({ where: { id, organizationId: req.user.organizationId, role: { in: ["MEMBER", "APPROVER"] } } });
        if (!target) return res.status(404).json({ message: "Organization user not found" });
        const user = await prisma.user.update({
            where: { id },
            data: { ...(name !== undefined ? { name: name.trim() } : {}), ...(email !== undefined ? { email: email.trim().toLowerCase() } : {}), ...(password ? { password: await bcrypt.hash(password, 12) } : {}) },
            omit: { password: true },
        });
        return res.json({ user });
    } catch (error) {
        if (error.code === "P2002") return res.status(409).json({ message: "An account already exists with this email" });
        return res.status(500).json({ message: "Failed to update organization user" });
    }
};

const setOrganizationUserStatus = async (req, res) => {
    const id = Number(req.params.id);
    if (!req.user.organizationId) return res.status(400).json({ message: "Administrator must belong to an organization" });
    if (!Number.isInteger(id) || id < 1 || typeof req.body.isActive !== "boolean") return res.status(400).json({ message: "Provide a valid user ID and isActive value" });
    try {
        const result = await prisma.user.updateMany({ where: { id, organizationId: req.user.organizationId, role: { in: ["MEMBER", "APPROVER"] } }, data: { isActive: req.body.isActive } });
        if (!result.count) return res.status(404).json({ message: "Organization user not found" });
        return res.json({ message: req.body.isActive ? "User activated" : "User deactivated" });
    } catch (error) { return res.status(500).json({ message: "Failed to update user status" }); }
};

const getAllSystemUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: { id: true, name: true, email: true, role: true, isActive: true, organizationId: true, createdAt: true, organization: { select: { name: true } } },
            orderBy: { createdAt: "desc" },
        });
        return res.json({ users });
    } catch (error) { return res.status(500).json({ message: "Failed to fetch users" }); }
};

const getSystemUserById = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid user ID" });
    try {
        const user = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true, name: true, email: true, role: true, isActive: true, createdAt: true,
                organization: { select: { id: true, name: true } },
                _count: { select: { accessRequests: true, accessGrants: true, auditLogs: true } },
                accessGrants: { select: { grantedAt: true, expiresAt: true, revokedAt: true, resource: { select: { name: true, provider: true } } }, orderBy: { grantedAt: "desc" }, take: 10 },
                accessRequests: { select: { status: true, requestedAt: true, resource: { select: { name: true } } }, orderBy: { requestedAt: "desc" }, take: 10 },
            },
        });
        if (!user) return res.status(404).json({ message: "User not found" });
        return res.json({ user });
    } catch (error) { return res.status(500).json({ message: "Failed to fetch user" }); }
};

const updateSystemUserRole = async (req, res) => {
    const userId = Number(req.params.id);
    const { role, organizationId } = req.body;
    if (!Number.isInteger(userId) || userId < 1 || !["SUPER_ADMIN", "ADMIN", "APPROVER", "MEMBER"].includes(role)) return res.status(400).json({ message: "Invalid user or role" });
    if (userId === req.user.id) return res.status(409).json({ message: "You cannot change your own system role" });
    try {
        let tenantId = null;
        if (role !== "SUPER_ADMIN") {
            tenantId = Number(organizationId);
            if (!Number.isInteger(tenantId) || !(await prisma.organization.findUnique({ where: { id: tenantId }, select: { id: true } }))) return res.status(400).json({ message: "Select an existing organization for this role" });
        }
        const user = await prisma.user.update({ where: { id: userId }, data: { role, organizationId: tenantId }, omit: { password: true } });
        return res.json({ user });
    } catch (error) {
        if (error.code === "P2025") return res.status(404).json({ message: "User not found" });
        return res.status(500).json({ message: "Failed to update user role" });
    }
};

const setSystemUserStatus = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || typeof req.body.isActive !== "boolean") return res.status(400).json({ message: "Provide a valid user ID and status" });
    if (id === req.user.id) return res.status(409).json({ message: "You cannot deactivate your own account" });
    try {
        const result = await prisma.user.updateMany({ where: { id }, data: { isActive: req.body.isActive } });
        if (!result.count) return res.status(404).json({ message: "User not found" });
        return res.json({ message: req.body.isActive ? "User activated" : "User deactivated" });
    } catch (error) { return res.status(500).json({ message: "Failed to update user status" }); }
};

// it will give users on base of id
const getUserById=async (req,res)=>{
    try {
        const id=req.user.id;

        const user=await prisma.user.findUnique({
            where:{
                id:Number(id)
            },
            omit:{
                password:true
            }
        })

        if(!user){
            return res.status(404).json({
                message:"user not found"
            })
        }

        res.status(200).json({user})
    } catch (error) {
        res.status(500).json({
            message:"failed to fetch user",
            error:error.message
        })
    }
}

// get my profile

const getMe=async (req,res)=>{
    try {
        const id=req.user.id;

        const user=await prisma.user.findUnique({
            where:{
                id:Number(id)
            },
            omit:{
                password:true
            }
        })

        if(!user){
            return res.status(404).json({
                message:"user not found"
            })
        }

        res.status(200).json({user})
    } catch (error) {
        res.status(500).json({
            message:"failed to fetch user",
            error:error.message
        })
    }
}

// now updating user details 

const updateUserDetails=async (req,res)=>{

    try {
        const {name,email}=req.body;
        const id=req.user.id;

        if (name !== undefined) {
            if (name.trim().length < 2) {
                return res.status(400).json({
                    message: "Name must be at least 2 characters"
                });
            }
        }

        if (email !== undefined) {
            if (!validator.isEmail(email)) {
                return res.status(400).json({
                    message: "Invalid email format"
                });
            }
        }
    
        const updatedUser=await prisma.user.update({
            where:{
                id:Number(id)
            },
            data:{
                name:name,
                email:email
            },
            omit:{
                password:true
            }
        })
        res.status(200).json({updatedUser});
    } catch (error) {

        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        res.status(500).json({
            message:"updating user details failed",
            error:error.message
        })
    }
}



const deleteUser=async (req,res)=>{

    try {
         const targetUserId = Number(req.params.id);

        const targetUser = await prisma.user.findUnique({
            where: {
                id: targetUserId
            }
        });

        if (!targetUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (targetUserId === req.user.id) return res.status(409).json({ message: "You cannot deactivate your own account" });

        if (targetUser.organizationId !== req.user.organizationId) {
            return res.status(403).json({
                message: "You cannot manage users from another organization"
            });
        }

        if (!["MEMBER", "APPROVER"].includes(targetUser.role)) return res.status(403).json({ message: "Only organization members and approvers can be deactivated here" });

        const userIsActive=await prisma.user.update({
            where:{
                id:targetUserId
            },
            data:{
                isActive:false
            },
            omit:{
                password:true
            }
        })

        res.status(200).json({userIsActive});
    } catch (error) {
        res.status(500).json({
            message:"failed to delete user",
            error:error.message
        })
    }
}


export {createUser,getAvailableOrganizationMembers,addExistingOrganizationMember,updateOrganizationUser,setOrganizationUserStatus,getUsers,getAllSystemUsers,getSystemUserById,updateSystemUserRole,setSystemUserStatus,getMe,getUserById,updateUserDetails,deleteUser};
