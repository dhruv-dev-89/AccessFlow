import express from "express";
import {createOrganizationUser, createUser, deleteUser, getMe, getUserById, getUsers, updateUserDetails} from "../controllers/users.controller.js" 
import { authMiddleware, authorize } from "../middlewares/authMiddleware.js";
const router=express.Router();

router.post("/createuser",createUser);

router.post("/users",authMiddleware,authorize("ADMIN"),getUsers);
router.get("/organization/users",authMiddleware,authorize("ADMIN"),getUsers);
router.post("/organization/users",authMiddleware,authorize("ADMIN"),createOrganizationUser);

router.get("/user/me",authMiddleware,getMe);

router.get("/user",authMiddleware,getUserById);

router.patch("/user/me",authMiddleware,updateUserDetails);

router.delete("/user/:id",authMiddleware,authorize("ADMIN"),deleteUser);


export default router;
