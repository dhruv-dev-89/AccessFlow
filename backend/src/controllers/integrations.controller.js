import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";
import { createLogs } from "./auditlogs.controllers.js";
import { getAppInstallations, getGitHubInstallationUrl, getInstallation, syncInstallationRepositories } from "../services/github.service.js";

const safeError = (error) => {
  const status = error.status;
  if (status === 404) return "GitHub installation or repository was not found";
  if (status === 403) return "GitHub denied this operation; check App permissions and rate limits";
  return "GitHub is temporarily unavailable or the integration is misconfigured";
};

export const startGithubInstallation = async (req, res) => {
  try {
    if (!req.user.organizationId) return res.status(400).json({ message: "You must belong to an organization first" });
    if (!process.env.GITHUB_INSTALL_STATE_SECRET) return res.status(503).json({ message: "GitHub installation is not configured" });

    const installations = (await getAppInstallations()).filter((item) => !item.suspended_at);

    if (installations) {
      const available = [];
      for (const item of installations) {
        const linked = await prisma.integration.findUnique({ where: { installationId: String(item.id) }, select: { organizationId: true } });
        if (!linked || linked.organizationId === req.user.organizationId) available.push(item);
      }

      if (available.length === 1) {
        const result = await linkInstallationToOrganization(req.user.organizationId, available[0].id, req.user.id);
        return res.json({ connected: true, ...result });
      }

      if (available.length > 1) {
        return res.json({ installations: available.map(({ id, account }) => ({ id, accountLogin: account.login, accountType: account.type?.toLowerCase() })) });
      }

      if (installations.length > 0) {
        return res.status(409).json({ message: "Every existing GitHub installation is already linked to another AccessFlow organization" });
      }
    }

    const state = jwt.sign({ userId: req.user.id, organizationId: req.user.organizationId, purpose: "github_installation", nonce: crypto.randomUUID() }, process.env.GITHUB_INSTALL_STATE_SECRET, { expiresIn: "10m", issuer: "accessflow" });
    return res.json({ installationUrl: getGitHubInstallationUrl(state) });
  } catch (error) {
    console.error("GitHub installation setup failed:", error.message);
    if (error.status === 409) return res.status(409).json({ message: error.message });
    if (error.status) return res.status(error.status === 403 ? 403 : 502).json({ message: safeError(error) });
    if (error.name !== "TokenExpiredError" && error.name !== "JsonWebTokenError") return res.status(502).json({ message: safeError(error) });
    return res.status(503).json({ message: "GitHub installation is not configured" });
  }
};

export const linkExistingGithubInstallation = async (req, res) => {
  const installationId = String(req.params.installationId || "");
  if (!/^\d+$/.test(installationId)) return res.status(400).json({ message: "Invalid GitHub installation ID" });
  if (!req.user.organizationId) return res.status(400).json({ message: "You must belong to an organization first" });
  try {
    const result = await linkInstallationToOrganization(req.user.organizationId, installationId, req.user.id);
    return res.json({ connected: true, ...result });
  } catch (error) {
    if (error.status === 409) return res.status(409).json({ message: error.message });
    console.error("GitHub installation linking failed:", error.message);
    return res.status(error.status === 403 ? 403 : 502).json({ message: safeError(error) });
  }
};

const linkInstallationToOrganization = async (organizationId, installationId, actorId = null) => {
  const installation = await getInstallation(installationId);
  if (installation.suspended_at) throw Object.assign(new Error("GitHub installation is suspended"), { status: 403 });

  const installationOrg = await prisma.integration.findUnique({ where: { installationId: String(installation.id) } });
  if (installationOrg && installationOrg.organizationId !== organizationId) {
    throw Object.assign(new Error("This GitHub installation is already linked to another AccessFlow organization"), { status: 409 });
  }

  const externalAccountId = String(installation.account.id);
  const prior = await prisma.integration.findFirst({ where: { organizationId, provider: "GITHUB", externalAccountId } });
  const integration = prior
    ? await prisma.integration.update({ where: { id: prior.id }, data: { installationId: String(installation.id), accountLogin: installation.account.login, accountType: installation.account.type?.toLowerCase(), status: "ACTIVE" } })
    : await prisma.integration.create({ data: { provider: "GITHUB", externalAccountId, accountLogin: installation.account.login, accountType: installation.account.type?.toLowerCase(), installationId: String(installation.id), organizationId } });
  await createLogs(actorId, "GITHUB_INTEGRATION_CONNECTED", null, null, { organizationId, details: { accountLogin: integration.accountLogin, accountType: integration.accountType } });
  const sync = await syncInstallationRepositories(integration);
  await createLogs(actorId, "GITHUB_REPOSITORIES_SYNCED", null, null, { organizationId, details: sync });
  return { accountLogin: integration.accountLogin, accountType: integration.accountType, ...sync };
};

export const finishGithubInstallation = async (req, res) => {
  const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").split(",")[0].trim();
  try {
    if (req.query.setup_action === "cancel") return res.redirect(`${frontendUrl}/org/resources?github=cancelled`);
    const { installation_id: installationId, state } = req.query;
    if (!installationId || !/^\d+$/.test(String(installationId)) || !state) return res.status(400).send("Invalid GitHub callback");
    const claims = jwt.verify(state, process.env.GITHUB_INSTALL_STATE_SECRET, { issuer: "accessflow" });
    if (claims.purpose !== "github_installation" || !claims.userId || !claims.organizationId) return res.status(400).send("Invalid GitHub installation state");
    const user = await prisma.user.findUnique({ where: { id: claims.userId }, select: { id: true, organizationId: true, role: true, isActive: true } });
    if (!user || !user.isActive || user.role !== "ADMIN" || user.organizationId !== claims.organizationId) return res.status(403).send("The initiating administrator is no longer authorized");

    await linkInstallationToOrganization(claims.organizationId, installationId, user.id);
    return res.redirect(`${frontendUrl}/org/resources?github=connected`);
  } catch (error) {
    console.error("GitHub installation callback failed:", error.message);
    const code = error.name === "TokenExpiredError" || error.name === "JsonWebTokenError" ? "invalid_state" : "install_failed";
    return res.redirect(`${frontendUrl}/org/resources?github=${code}`);
  }
};

export const getGithubIntegration = async (req, res) => {
  try {
    const integration = await prisma.integration.findFirst({ where: { organizationId: req.user.organizationId, provider: "GITHUB" }, include: { resources: { where: { provider: "GITHUB" }, orderBy: { name: "asc" } } } });
    return res.json({ integration: integration ? { id: integration.id, accountLogin: integration.accountLogin, accountType: integration.accountType, status: integration.status, repositories: integration.resources } : null });
  } catch (error) { return res.status(500).json({ message: "Failed to retrieve GitHub integration" }); }
};

export const syncGithub = async (req, res) => {
  try {
    const integration = await prisma.integration.findFirst({ where: { organizationId: req.user.organizationId, provider: "GITHUB" } });
    if (!integration) return res.status(404).json({ message: "GitHub is not connected for this organization" });
    if (integration.status !== "ACTIVE") return res.status(409).json({ message: `GitHub integration is ${integration.status.toLowerCase()}; reconnect or restore it before syncing` });
    const result = await syncInstallationRepositories(integration);
    await createLogs(req.user.id, "GITHUB_REPOSITORIES_SYNCED", null, null, { organizationId: req.user.organizationId, details: result });
    return res.json({ message: "GitHub repositories synchronized", ...result });
  } catch (error) { console.error("GitHub repository sync failed:", error.message); return res.status(error.status === 403 ? 403 : 502).json({ message: safeError(error) }); }
};

export const disconnectGithub = async (req, res) => {
  try {
    const integration = await prisma.integration.findFirst({ where: { organizationId: req.user.organizationId, provider: "GITHUB" }, include: { resources: { include: { accessGrants: { where: { revokedAt: null, expiresAt: { gt: new Date() } } } } } } });
    if (!integration) return res.status(404).json({ message: "GitHub is not connected" });
    const active = integration.resources.flatMap((resource) => resource.accessGrants);
    if (active.length) return res.status(409).json({ message: "Revoke or allow active GitHub access grants to expire before disconnecting", activeGrants: active.length });
    await prisma.$transaction(async (tx) => {
      const resources = await tx.resource.findMany({ where: { integrationId: integration.id, provider: "GITHUB" }, select: { id: true, metadata: true } });
      for (const resource of resources) await tx.resource.update({ where: { id: resource.id }, data: { integrationId: null, metadata: { ...(resource.metadata || {}), disconnected: true } } });
      await tx.integration.delete({ where: { id: integration.id } });
    });
    await createLogs(req.user.id, "GITHUB_INTEGRATION_DISCONNECTED", null, null, { organizationId: req.user.organizationId, details: { accountLogin: integration.accountLogin } });
    return res.json({ message: "GitHub disconnected from AccessFlow. This does not uninstall the GitHub App." });
  } catch (error) { console.error("GitHub disconnect failed:", error.message); return res.status(500).json({ message: "Failed to disconnect GitHub" }); }
};

export const githubWebhook = async (req, res) => {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret) return res.status(503).send("Webhook is not configured");
  const rawBody = req.rawBody || (Buffer.isBuffer(req.body) ? req.body : null);
  if (!rawBody) return res.status(400).send("Raw webhook body is unavailable");
  const signature = req.get("x-hub-signature-256") || "";
  const expected = `sha256=${crypto.createHmac("sha256", secret).update(rawBody).digest("hex")}`;
  const a = Buffer.from(signature); const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).send("Invalid webhook signature");
  const event = req.get("x-github-event");
  const delivery = req.get("x-github-delivery");
  let payload;
  try { payload = JSON.parse(rawBody.toString("utf8")); } catch { return res.status(400).send("Invalid webhook body"); }
  try {
    const id = String(payload.installation?.id || "");
    if (!id) return res.status(202).json({ ignored: true });
    const integration = await prisma.integration.findUnique({ where: { installationId: id } });
    if (!integration) return res.status(202).json({ ignored: true });
    if (event === "installation" && payload.action === "deleted") {
      await prisma.integration.update({ where: { id: integration.id }, data: { status: "UNINSTALLED" } });
      await createLogs(null, "GITHUB_INTEGRATION_DISCONNECTED", null, null, { organizationId: integration.organizationId, details: { actor: "GitHub App", reason: "installation deleted", delivery } });
      const active = await prisma.accessGrant.count({ where: { resource: { integrationId: integration.id }, revokedAt: null, expiresAt: { gt: new Date() } } });
      if (active) console.warn("GitHub installation removed while active grants remain; repository collaborators require GitHub-side review", { integrationId: integration.id, activeGrants: active, delivery });
      return res.json({ processed: true });
    }
    if (event === "installation" && ["suspend", "unsuspend"].includes(payload.action)) {
      await prisma.integration.update({ where: { id: integration.id }, data: { status: payload.action === "suspend" ? "SUSPENDED" : "ACTIVE" } });
      return res.json({ processed: true });
    }
    if (event === "installation_repositories") {
      const sync = await syncInstallationRepositories(integration);
      await createLogs(null, "GITHUB_REPOSITORIES_SYNCED", null, null, { organizationId: integration.organizationId, details: { ...sync, actor: "GitHub App", delivery } });
      return res.json({ processed: true });
    }
    if (event === "installation" && ["created", "new_permissions_accepted"].includes(payload.action)) {
      const sync = await syncInstallationRepositories(integration);
      await createLogs(null, "GITHUB_REPOSITORIES_SYNCED", null, null, { organizationId: integration.organizationId, details: { ...sync, actor: "GitHub App", delivery } });
      return res.json({ processed: true });
    }
    return res.json({ ignored: true });
  } catch (error) { console.error("GitHub webhook processing failed:", error.message, { delivery }); return res.status(502).json({ message: "Webhook processing failed; GitHub may retry" }); }
};
