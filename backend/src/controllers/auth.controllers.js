import bcrypt from "bcrypt"
import prisma from "../lib/prisma.js";
import jwt from "jsonwebtoken";

import dotenv from "dotenv"
dotenv.config();

const login=async (req,res)=>{
    try {
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const { password } = req.body;
        if (!email || typeof password !== "string" || !password) return res.status(400).json({ message: "Email and password are required" });

        const user=await prisma.user.findUnique({
            where:{
                email:email
            }
        })

        if(!user){
            return res.status(404).json({
                message:"User Not Found Please Login"
            })
        };

        if (!user.emailVerifiedAt) {
            return res.status(403).json({ message: "Please verify your email address before signing in" });
        }

        const comparePassword=await bcrypt.compare(password,user.password);
        
        if(!comparePassword){
            return res.status(401).json({
                message:"Wrong password"
            })
        }

        if (!user.isActive) {
            return res.status(403).json({
                message: "User account is inactive"
            });
        }

        if (user.organizationId) {
            const organization = await prisma.organization.findUnique({ where: { id: user.organizationId }, select: { isActive: true } });
            if (!organization?.isActive) return res.status(403).json({ message: "Organization is inactive" });
        }
        
        const token=jwt.sign({
            userId:user.id,
            email:user.email,
            organizationId:user.organizationId
        },
            process.env.JWT_SECRET,
        {
            expiresIn:"1d"
        });

        res.status(200).json({
            message:"Logged In successfully",
            token
        })

    } catch (error) {
        res.status(500).json({
            message:"Failed to login user",
            error:error.message
        })
    }
}


export {login}
