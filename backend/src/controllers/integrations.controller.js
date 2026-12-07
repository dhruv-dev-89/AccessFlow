import jwt from "jsonwebtoken";
import { getGitHubInstallationUrl } from "../services/github.service.js";

const startGithubInstallation = async (req, res) => {
    try {
        const user = req.user;

        if (!user.organizationId) {
            return res.status(400).json({
                message: "You must belong to an organization first"
            });
        }

        const state = jwt.sign(
            {
                userId: user.id,
                organizationId: user.organizationId,
                purpose: "github_installation"
            },
            process.env.GITHUB_INSTALL_STATE_SECRET,
            {
                expiresIn: "10m"
            }
        );

        const installationUrl = getGitHubInstallationUrl(state);

        return res.status(200).json({
            message: "GitHub installation URL generated",
            installationUrl
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to start GitHub installation"
        });
    }
};

export { startGithubInstallation };