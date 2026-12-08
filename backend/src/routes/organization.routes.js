import express from "express"
import { createOrganization, createSystemOrganization, getAllOrganizations } from "../controllers/organization.controller.js"
import { getAllSystemUsers, updateSystemUserRole } from "../controllers/users.controller.js"
import { authMiddleware, authorize } from "../middlewares/authMiddleware.js";
const router=express.Router()

router.post("/create-organization",authMiddleware,createOrganization);

router.get("/admin/organizations", authMiddleware, authorize("SUPER_ADMIN"), getAllOrganizations);
router.post("/admin/organizations", authMiddleware, authorize("SUPER_ADMIN"), createSystemOrganization);
router.get("/admin/users", authMiddleware, authorize("SUPER_ADMIN"), getAllSystemUsers);
router.patch("/admin/users/:id/role", authMiddleware, authorize("SUPER_ADMIN"), updateSystemUserRole);

export default router
