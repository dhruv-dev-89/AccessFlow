import express from "express";
import { getMyNotifications, markNotificationRead } from "../controllers/notifications.controllers.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();
router.get("/notifications", authMiddleware, getMyNotifications);
router.patch("/notifications/:id/read", authMiddleware, markNotificationRead);
export default router;
