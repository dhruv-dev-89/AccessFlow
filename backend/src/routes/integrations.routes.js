import express from "express";

import { startGithubInstallation, linkExistingGithubInstallation, finishGithubInstallation, getGithubIntegration, syncGithub, disconnectGithub, githubWebhook } from "../controllers/integrations.controller.js";

import {
    authMiddleware,
    authorize
} from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/integrations/github/webhook", express.raw({ type: "application/json" }), githubWebhook);
router.get("/integrations/github/callback", finishGithubInstallation);

router.get(
    "/integrations/github/install",
    authMiddleware,
    authorize("ADMIN"),
    startGithubInstallation
);

router.post(
    "/integrations/github/installations/:installationId",
    authMiddleware,
    authorize("ADMIN"),
    linkExistingGithubInstallation
);

router.get("/integrations/github", authMiddleware, authorize("ADMIN"), getGithubIntegration);
router.post("/integrations/github/sync", authMiddleware, authorize("ADMIN"), syncGithub);
router.delete("/integrations/github", authMiddleware, authorize("ADMIN"), disconnectGithub);

router.patch("/me/github", authMiddleware, async (req, res) => {
    const login = String(req.body.githubLogin || "").trim();
    if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(login)) return res.status(400).json({ message: "Enter a valid GitHub username" });
    try {
        const user = await (await import("../lib/prisma.js")).default.user.update({ where: { id: req.user.id }, data: { githubLogin: login } });
        return res.json({ githubLogin: user.githubLogin });
    } catch (error) {
        if (error.code === "P2002") return res.status(409).json({ message: "That GitHub username is already linked to another AccessFlow member" });
        return res.status(500).json({ message: "Failed to save GitHub username" });
    }
});

export default router;
