import prisma from "../lib/prisma.js";

const createOrganization= async (req,res)=>{

    try {
        const {name}=req.body;

        const userId = req.user.id;

        if (!name || name.trim().length < 2) {
            return res.status(400).json({
                message: "Organization name must be at least 2 characters"
            });
        }

        if (req.user.organizationId) {
            return res.status(400).json({
                message: "User already belongs to an organization"
            });
        }

        

        const result=await prisma.$transaction(async(tx)=>{

            const organization= await tx.organization.create({
                data:{
                    name:name.trim(),
                }
            })

            const user=await tx.user.update({
                where:{
                    id:userId
                },
                data:{
                    organizationId:organization.id,
                    role:"ADMIN"
                },
                omit:{
                    password:true
                }
            })
            return {
                organization,
                user
            };
        })

        res.status(200).json({result});
    } catch (error) {
        res.status(500).json({
            message:"failed to create organization",
            error:error.message
        })
    }
}

const getAllOrganizations = async (req, res) => {
    try {
        const organizations = await prisma.organization.findMany({
            include: { _count: { select: { users: true, resources: true, integrations: true } } },
            orderBy: { createdAt: "desc" },
        });
        return res.json({ organizations });
    } catch (error) { return res.status(500).json({ message: "Failed to fetch organizations" }); }
};

const createSystemOrganization = async (req, res) => {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    if (name.length < 2) return res.status(400).json({ message: "Organization name must be at least 2 characters" });
    try {
        const organization = await prisma.organization.create({ data: { name } });
        return res.status(201).json({ organization });
    } catch (error) { return res.status(500).json({ message: "Failed to create organization" }); }
};



export {createOrganization,getAllOrganizations,createSystemOrganization}
