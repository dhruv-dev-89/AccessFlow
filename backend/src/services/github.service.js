import { createAppAuth } from "@octokit/auth-app";
import fs from "fs";
import path from "path";
import "dotenv/config";
import { Octokit } from "@octokit/rest";

const privateKeyPath = path.resolve(
    process.cwd(),
    process.env.GITHUB_PRIVATE_KEY_PATH
);

const privateKey = fs.readFileSync(privateKeyPath, "utf8");

const appAuth = createAppAuth({
    appId: process.env.GITHUB_APP_ID,
    privateKey,
});

// Generate installation access token
export const getInstallationToken = async (installationId) => {
    const auth = await appAuth({
        type: "installation",
        installationId: Number(installationId),
    });
    return auth.token;
};

export const getInstallationRepositories = async (installationId) => {
    const token = await getInstallationToken(installationId);

    const octokit = new Octokit({
        auth: token,
    });

    const repositories = await octokit.paginate(
        octokit.apps.listReposAccessibleToInstallation,
        {
            per_page: 100,
        }
    );

    return repositories.map((repo) => ({
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        private: repo.private,
        url: repo.html_url,
        description: repo.description,
    }));
};

export const getGitHubInstallationUrl = (state) => {
    const params = new URLSearchParams({
        state,
    });

    return `https://github.com/apps/${process.env.GITHUB_APP_SLUG}/installations/new?${params.toString()}`;
};