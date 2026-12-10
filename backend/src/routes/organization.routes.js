import express from "express"
import { createOrganization, getAllOrganizations, deactivateSystemOrganization, updateOrganizationContact, getOrganizationContact } from "../controllers/organization.controller.js"
import { getAllSystemUsers, setSystemUserStatus } from "../controllers/users.controller.js"
import { authMiddleware, authorize } from "../middlewares/authMiddleware.js";
const router=express.Router()

router.post("/create-organization",authMiddleware,createOrganization);
router.patch("/organization/contact", authMiddleware, authorize("ADMIN"), updateOrganizationContact);
router.get("/organization/contact", authMiddleware, authorize("ADMIN"), getOrganizationContact);

router.get("/admin/organizations", authMiddleware, authorize("SUPER_ADMIN"), getAllOrganizations);
router.delete("/admin/organizations/:id", authMiddleware, authorize("SUPER_ADMIN"), deactivateSystemOrganization);
router.get("/admin/users", authMiddleware, authorize("SUPER_ADMIN"), getAllSystemUsers);
router.patch("/admin/users/:id/status", authMiddleware, authorize("SUPER_ADMIN"), setSystemUserStatus);

export default router
