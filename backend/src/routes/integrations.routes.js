import express from "express";

import { startGithubInstallation } from "../controllers/integrations.controller.js";

import {
    authMiddleware,
    authorize
} from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get(
    "/integrations/github/install",
    authMiddleware,
    authorize("ADMIN"),
    startGithubInstallation
);

export default router;