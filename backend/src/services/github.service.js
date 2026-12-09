import { createAppAuth } from "@octokit/auth-app";
import { Octokit } from "@octokit/rest";
import fs from "node:fs";
import path from "node:path";
import prisma from "../lib/prisma.js";

let appAuth;
const getAppAuth = () => {
  const encodedPrivateKey = process.env.GITHUB_PRIVATE_KEY_BASE64;
  const inlinePrivateKey = process.env.GITHUB_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const privateKey = encodedPrivateKey
    ? Buffer.from(encodedPrivateKey, "base64").toString("utf8")
    : inlinePrivateKey;
  if (!process.env.GITHUB_APP_ID || (!privateKey && !process.env.GITHUB_PRIVATE_KEY_PATH)) {
    throw new Error("GitHub App credentials are not configured");
  }
  if (!appAuth) {
    const loadedPrivateKey = privateKey || fs.readFileSync(path.resolve(process.cwd(), process.env.GITHUB_PRIVATE_KEY_PATH), "utf8");
    appAuth = createAppAuth({ appId: process.env.GITHUB_APP_ID, privateKey: loadedPrivateKey });
  }
  return appAuth;
};

export const getAppOctokit = async () => {
  const auth = await getAppAuth()({ type: "app" });
  return new Octokit({ auth: auth.token });
};

export const getAppInstallations = async () => {
  const octokit = await getAppOctokit();
  return octokit.paginate(octokit.apps.listInstallations, { per_page: 100 });
};

export const getInstallationToken = async (installationId) => {
  const id = Number(installationId);
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Invalid GitHub installation ID");
  const auth = await getAppAuth()({ type: "installation", installationId: id });
  return auth.token;
};

export const getInstallation = async (installationId) => {
  const octokit = await getAppOctokit();
  const { data } = await octokit.apps.getInstallation({ installation_id: Number(installationId) });
  return data;
};

export const getInstallationRepositories = async (installationId) => {
  const octokit = new Octokit({ auth: await getInstallationToken(installationId) });
  return octokit.paginate(octokit.apps.listReposAccessibleToInstallation, { per_page: 100 });
};

export const syncInstallationRepositories = async (integration) => {
  const repos = await getInstallationRepositories(integration.installationId);
  const presentIds = repos.map((repo) => String(repo.id));
  const removed = await prisma.$transaction(async (tx) => {
    await Promise.all(repos.map((repo) => prismaResourceUpsert(tx, integration, repo)));
    const missing = await tx.resource.findMany({
      where: { integrationId: integration.id, provider: "GITHUB", ...(presentIds.length ? { externalId: { notIn: presentIds } } : {}) },
      select: { id: true, metadata: true },
    });
    await Promise.all(missing.map((resource) => tx.resource.update({ where: { id: resource.id }, data: { metadata: { ...(resource.metadata || {}), removed: true } } })));
    return missing;
  }, { maxWait: 10000, timeout: 30000 });
  return { synchronized: repos.length, removed: removed.length };
};

async function prismaResourceUpsert(tx, integration, repo) {
  return tx.resource.upsert({
    where: { integrationId_externalId: { integrationId: integration.id, externalId: String(repo.id) } },
    create: {
      name: repo.name, description: repo.description, provider: "GITHUB", externalId: String(repo.id),
      externalUrl: repo.html_url, resourceType: "REPOSITORY", organizationId: integration.organizationId,
      integrationId: integration.id,
      metadata: { fullName: repo.full_name, private: repo.private, defaultBranch: repo.default_branch, archived: repo.archived, visibility: repo.visibility, removed: false },
    },
    update: {
      name: repo.name, description: repo.description, externalUrl: repo.html_url,
      metadata: { fullName: repo.full_name, private: repo.private, defaultBranch: repo.default_branch, archived: repo.archived, visibility: repo.visibility, removed: false },
    },
  });
}

export const addRepositoryCollaborator = async ({ integration, repository, username }) => {
  const octokit = new Octokit({ auth: await getInstallationToken(integration.installationId) });
  const [owner, repo] = String(repository.metadata?.fullName || "").split("/");
  if (!owner || !repo) throw new Error("Repository owner could not be verified");
  const isOrganizationRepository = integration.accountType === "organization";
  const response = await octokit.repos.addCollaborator({
    owner,
    repo,
    username,
    ...(isOrganizationRepository ? { permission: "pull" } : {}),
  });
  return {
    invitationCreated: response.status === 201,
    permission: isOrganizationRepository ? "pull" : "push",
  };
};

export const removeRepositoryCollaborator = async ({ integration, repository, username }) => {
  const octokit = new Octokit({ auth: await getInstallationToken(integration.installationId) });
  const [owner, repo] = String(repository.metadata?.fullName || "").split("/");
  if (!owner || !repo) throw new Error("Repository owner could not be verified");
  await octokit.repos.removeCollaborator({ owner, repo, username });
};

export const getGitHubInstallationUrl = (state) => {
  if (!process.env.GITHUB_APP_SLUG) throw new Error("GITHUB_APP_SLUG is not configured");
  return `https://github.com/apps/${process.env.GITHUB_APP_SLUG}/installations/new?state=${encodeURIComponent(state)}`;
};
