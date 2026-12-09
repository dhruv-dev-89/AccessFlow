import prisma from "../lib/prisma.js";
import { createLogs } from "./auditlogs.controllers.js";
import { addRepositoryCollaborator, removeRepositoryCollaborator } from "../services/github.service.js";

const MIN_GRANT_MINUTES = 2 * 60;
const MAX_GRANT_MINUTES = 30 * 24 * 60;

const approveRequest = async (req, res) => {
    let request;
    let integration;
    let invitationCreated = false;
    let githubPermission;
    try {
        const approverId = req.user.id;
        const accessRequestId = Number(req.params.id);
        const comment = req.body.comment;
        const durationMinutes = Number(req.body.durationMinutes);

        if (!Number.isSafeInteger(accessRequestId) || accessRequestId <= 0) {
            return res.status(400).json({ message: "Invalid access request ID" });
        }
        if (!Number.isSafeInteger(durationMinutes) || durationMinutes < MIN_GRANT_MINUTES || durationMinutes > MAX_GRANT_MINUTES) {
            return res.status(400).json({ message: "Access duration must be between 2 hours and 30 days" });
        }

        request = await prisma.accessRequest.findFirst({
            where: {
                id: accessRequestId,
                status: "PENDING",
                ...(req.user.role === "APPROVER" ? { approverId } : {}),
                resource: { organizationId: req.user.organizationId },
            },
            include: { requestedBy: true, resource: true },
        });

        if (!request) {
            return res.status(404).json({ message: "Pending request not found" });
        }

        if (await prisma.accessGrant.findUnique({ where: { accessRequestId } })) {
            return res.status(409).json({ message: "This request already has an access grant" });
        }

        const githubResource = request.resource.provider === "GITHUB";
        if (githubResource) {
            const username = request.requestedBy.githubLogin?.trim();
            if (!username) {
                return res.status(409).json({ message: "The member must save their GitHub username before this request can be approved" });
            }

            integration = await prisma.integration.findFirst({
                where: {
                    id: request.resource.integrationId,
                    organizationId: req.user.organizationId,
                    provider: "GITHUB",
                },
            });
            if (!integration || integration.status !== "ACTIVE") {
                return res.status(409).json({ message: "The GitHub App integration is not active for this repository" });
            }
            if (request.resource.metadata?.removed || request.resource.metadata?.disconnected) {
                return res.status(409).json({ message: "This repository is no longer available in the GitHub App integration" });
            }

            try {
                const result = await addRepositoryCollaborator({
                    integration,
                    repository: request.resource,
                    username,
                });
                invitationCreated = result.invitationCreated;
                githubPermission = result.permission;
            } catch (error) {
                const validationDetails = Array.isArray(error.response?.data?.errors)
                    ? error.response.data.errors.map((item) => item.message || [item.resource, item.field, item.code].filter(Boolean).join(" / ")).filter(Boolean)
                    : [];
                console.error("GitHub collaborator approval failed:", JSON.stringify({
                    status: error.status,
                    message: error.response?.data?.message || error.message,
                    errors: validationDetails,
                }));
                if (error.status === 403) {
                    return res.status(403).json({ message: "GitHub denied the collaborator invite. Check that the GitHub App has repository administration write access." });
                }
                if (error.status === 404) {
                    return res.status(404).json({ message: "GitHub could not find the repository or member username" });
                }
                if (error.status === 422) {
                    const detail = validationDetails.length
                        ? ` GitHub said: ${validationDetails.join("; ")}.`
                        : " GitHub reports validation failure or that the invite endpoint was spammed. Avoid repeated retries; verify the username and repo invitation settings, then retry later.";
                    return res.status(422).json({ message: `GitHub rejected the collaborator invitation. No grant or invite was created.${detail}` });
                }
                return res.status(502).json({ message: "GitHub could not grant repository access. The request remains pending; try again after checking the integration." });
            }
        }

        const expiresAt = new Date(Date.now() + durationMinutes * 60 * 1000);
        let approvalAndGrant;
        try {
            approvalAndGrant = await prisma.$transaction(async (tx) => {
                const stillPending = await tx.accessRequest.findFirst({
                    where: {
                        id: accessRequestId,
                        status: "PENDING",
                        ...(req.user.role === "APPROVER" ? { approverId } : {}),
                        resource: { organizationId: req.user.organizationId },
                    },
                    select: { id: true },
                });
                if (!stillPending) {
                    const error = new Error("This request has already been handled");
                    error.status = 409;
                    throw error;
                }

                const approval = await tx.approval.create({
                    data: {
                        decision: "APPROVED",
                        comment,
                        accessRequestId,
                        approvedById: approverId,
                    },
                });
                await tx.accessRequest.update({
                    where: { id: accessRequestId },
                    data: { status: "APPROVED" },
                });
                const accessGranted = await tx.accessGrant.create({
                    data: {
                        userId: request.requestedById,
                        resourceId: request.resourceId,
                        accessRequestId,
                        expiresAt,
                        githubLoginAtGrant: githubResource ? request.requestedBy.githubLogin : null,
                    },
                });

                return { approval, accessGranted };
            });
        } catch (error) {
            if (invitationCreated) {
                try {
                    await removeRepositoryCollaborator({
                        integration,
                        repository: request.resource,
                        username: request.requestedBy.githubLogin,
                    });
                } catch (cleanupError) {
                    console.error("Could not clean up GitHub invitation after approval persistence failed:", cleanupError.message);
                }
            }
            if (error.status === 409) return res.status(409).json({ message: error.message });
            throw error;
        }

        const logResults = await Promise.allSettled([
            createLogs(approverId, "ACCESS_APPROVED", accessRequestId, request.resourceId),
            createLogs(request.requestedById, "ACCESS_GRANTED", accessRequestId, request.resourceId),
        ]);
        logResults.filter((result) => result.status === "rejected").forEach((result) => {
            console.error("Could not write access approval audit log:", result.reason?.message);
        });

        return res.status(201).json({
            approveRequestStatus: approvalAndGrant.approval,
            accessGranted: approvalAndGrant.accessGranted,
            ...(githubResource ? {
                github: {
                    username: request.requestedBy.githubLogin,
                    permission: githubPermission,
                    invitationCreated,
                },
            } : {}),
        });
    } catch (error) {
        console.error("Failed to approve and grant access:", error.message);
        return res.status(500).json({ message: "Failed to approve and grant access" });
    }
};

const rejectRequest = async (req, res) => {
    try {
        const rejectorId = req.user.id;
        const accessRequestId = Number(req.params.id);
        const comment = req.body.comment;

        const request = await prisma.accessRequest.findFirst({
            where: {
                id: accessRequestId,
                status: "PENDING",
                ...(req.user.role === "APPROVER" ? { approverId: rejectorId } : {}),
                resource: { organizationId: req.user.organizationId },
            },
            select: { id: true, resourceId: true },
        });

        if (!request) return res.status(404).json({ message: "Pending request not found" });

        const rejectedRequestStatus = await prisma.$transaction(async (tx) => {
            const rejection = await tx.approval.create({
                data: {
                    decision: "REJECTED",
                    comment,
                    accessRequestId,
                    approvedById: rejectorId,
                },
            });
            await tx.accessRequest.update({ where: { id: accessRequestId }, data: { status: "REJECTED" } });
            return rejection;
        });

        try {
            await createLogs(rejectorId, "ACCESS_REJECTED", accessRequestId, request.resourceId);
        } catch (error) {
            console.error("Could not write access rejection audit log:", error.message);
        }
        return res.status(201).json({ rejectedRequestStatus });
    } catch (error) {
        console.error("Failed to reject access request:", error.message);
        return res.status(500).json({ message: "Failed to reject access request" });
    }
};

export { approveRequest, rejectRequest };
