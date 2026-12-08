import express from "express"
import { createOrganization, createSystemOrganization, getAllOrganizations, getSystemOrganizationById } from "../controllers/organization.controller.js"
import { getAllSystemUsers, getSystemUserById, setSystemUserStatus, updateSystemUserRole } from "../controllers/users.controller.js"
import { authMiddleware, authorize } from "../middlewares/authMiddleware.js";
const router=express.Router()

router.post("/create-organization",authMiddleware,createOrganization);

router.get("/admin/organizations", authMiddleware, authorize("SUPER_ADMIN"), getAllOrganizations);
router.get("/admin/organizations/:id", authMiddleware, authorize("SUPER_ADMIN"), getSystemOrganizationById);
router.post("/admin/organizations", authMiddleware, authorize("SUPER_ADMIN"), createSystemOrganization);
router.get("/admin/users", authMiddleware, authorize("SUPER_ADMIN"), getAllSystemUsers);
router.get("/admin/users/:id", authMiddleware, authorize("SUPER_ADMIN"), getSystemUserById);
router.patch("/admin/users/:id/role", authMiddleware, authorize("SUPER_ADMIN"), updateSystemUserRole);
router.patch("/admin/users/:id/status", authMiddleware, authorize("SUPER_ADMIN"), setSystemUserStatus);

export default router
