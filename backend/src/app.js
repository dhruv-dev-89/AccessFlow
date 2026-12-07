import express from "express";
const app=express();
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

app.use(express.json());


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

export default app