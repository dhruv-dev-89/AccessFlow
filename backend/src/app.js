import "dotenv/config";
import express from "express";
const app=express();
app.set("trust proxy", 1);
import prisma from "./lib/prisma.js";

import userRoutes from "./routes/users.routes.js"
import organizationRoutes from "./routes/organization.routes.js"
import resourceRoutes from "./routes/resources.routes.js"
import accessRequestRoutes from "./routes/accessRequest.routes.js"
import approvalRoutes from "./routes/approval.routes.js"
import accessGrantRoutes from "./routes/accessGrant.routes.js"
import auditLogsRoutes from "./routes/auditlogs.routes.js"
import authRoutes from "./routes/auth.routes.js";
import joinRequestRoutes from "./routes/joinRequest.routes.js"
import integrationRoutes from "./routes/integrations.routes.js";
import notificationRoutes from "./routes/notifications.routes.js";

const allowedOrigins = new Set((process.env.FRONTEND_URL || "http://localhost:5173").split(",").map((origin) => origin.trim()));
app.use((req, res, next) => {
    const origin = req.get("origin");
    if (origin && allowedOrigins.has(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, X-GitHub-Event, X-GitHub-Delivery, X-Hub-Signature-256");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    }
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
});

app.use(express.json({ verify: (req, res, buffer) => {
    if (req.originalUrl === "/api/integrations/github/webhook") req.rawBody = Buffer.from(buffer);
} }));

app.get("/health", (_req, res) => res.status(200).json({ status: "ok", service: "AccessFlow API" }));
app.get("/api/health", (_req, res) => res.status(200).json({ status: "ok" }));


app.use("/api", authRoutes);

app.use("/api",userRoutes);

app.use("/api",organizationRoutes);

app.use("/api",resourceRoutes);

app.use("/api",accessRequestRoutes);

app.use("/api",approvalRoutes);

app.use("/api",accessGrantRoutes);

app.use("/api",auditLogsRoutes);

app.use("/api",joinRequestRoutes);

app.use("/api", integrationRoutes);

app.use("/api", notificationRoutes);

export default app
