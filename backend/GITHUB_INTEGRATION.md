# GitHub App integration

## Configuration

Keep the existing backend variables configured: `GITHUB_APP_ID`, `GITHUB_PRIVATE_KEY_PATH`, `GITHUB_APP_SLUG`, `GITHUB_INSTALL_STATE_SECRET`, `DATABASE_URL`, and `JWT_SECRET`. The installation state secret must be a long random value. Add `GITHUB_WEBHOOK_SECRET` for webhook signature verification. Set `FRONTEND_URL` to the public frontend origin (defaults to `http://localhost:5173`) and `PORT` if the backend should use a port other than `3000`. In the frontend, set `VITE_API_URL` to the backend API origin, such as `http://localhost:3000/api`.

The certificate remains under `backend/certificate/` and must not be committed.

## GitHub App settings

Set the App's **Setup URL** to:

`https://<public-backend-host>/api/integrations/github/callback`

Set the App's **Webhook URL** to:

`https://<public-backend-host>/api/integrations/github/webhook`

Use the same secret as `GITHUB_WEBHOOK_SECRET` in the GitHub App settings. Subscribe to `installation` and `installation_repositories` events. The existing Repository Administration read/write and Metadata read permissions are sufficient for repository discovery and collaborator management; no additional permissions are required for the current workflow. The app's organization owners must approve the requested installation permissions.

GitHub requires a publicly reachable HTTPS URL for setup callbacks and webhooks. For local development, expose the backend through a temporary HTTPS tunnel (for example, a developer controlled Cloudflare Tunnel or ngrok URL), use that URL for the Setup URL and webhook URL, and set `FRONTEND_URL` to the reachable frontend origin. Update the GitHub App settings when the tunnel URL changes. Do not expose the private key through the tunnel or frontend.

## Access behavior

Members save their GitHub username from the member Resources page. Once an AccessFlow request is approved, an administrator creates the grant using the existing access grant endpoint. GitHub receives the minimum repository permission, `pull` (read access), because AccessFlow currently stores no access level on requests or grants. The username used is saved on the grant so later username edits do not change who is revoked. No grant is created or sent to GitHub when a request is merely submitted or rejected.

Revoking an active GitHub grant first removes the collaborator from GitHub, then records the revoke in AccessFlow. Expiration runs through the existing minute cron job; failed GitHub removals remain retryable and are logged. Sync marks removed repositories in metadata and preserves their AccessFlow history. Disconnect blocks while active grants remain and preserves historical resource rows. Disconnecting in AccessFlow does not uninstall the GitHub App. Uninstalling or suspending the App also does not guarantee that collaborator access created through GitHub is removed; review collaborators in GitHub when the webhook reports an uninstall, because the app can no longer call the removal API.

## API endpoints

All protected endpoints use `Authorization: Bearer <JWT>`. Organization scope always comes from the authenticated user's current database record.

| Method and path | Role | Request | Success |
| --- | --- | --- | --- |
| `GET /api/integrations/github/install` | ADMIN | No body | `{ installationUrl }`; follow the URL in a browser. |
| `GET /api/integrations/github/callback` | GitHub callback; signed state | GitHub supplies `installation_id`, `setup_action`, and `state` | Verifies state and installation, stores the integration, syncs repositories, and redirects to the frontend. Cancellation/error redirects include `?github=cancelled`, `invalid_state`, or `install_failed`. |
| `GET /api/integrations/github` | ADMIN | No body | `{ integration: null }` or account, status, and repositories. |
| `POST /api/integrations/github/sync` | ADMIN | No body | `{ message, synchronized, removed }`. |
| `DELETE /api/integrations/github` | ADMIN | No body | Disconnects in AccessFlow; `409` if active grants remain. Does not uninstall the GitHub App. |
| `PATCH /api/me/github` | Any signed-in member | `{ "githubLogin": "octocat" }` | Stores the GitHub username on the current user. |
| `GET /api/available-resources` | Any signed-in member | No body | Lists tenant-owned resources and active GitHub repositories available for requests. |
| `GET /api/my/access-grants` | Any signed-in member | No body | Lists only the authenticated member's grants, including expiration/revocation state. |
| `POST /api/access-requests` | Any signed-in member | `{ "resourceId": 123, "reason": "..." }` | Creates a pending request; unavailable GitHub repositories return `409`. |
| `POST /api/approval/:id` | APPROVER or ADMIN | Optional `{ "comment": "..." }` | Approves the pending request. Does not create a grant itself. |
| `POST /api/rejected/:id` | APPROVER or ADMIN | Optional `{ "comment": "..." }` | Rejects the pending request; no GitHub access is granted. |
| `POST /api/access-grants` | ADMIN | `{ "accessRequestId": 123, "expiresAt": "2030-01-01T00:00:00.000Z" }` | Creates the AccessFlow grant and grants GitHub `pull` permission for GitHub resources, only after approval. |
| `PATCH /api/access-grants/:id/revoke` | ADMIN | No body | Removes the GitHub collaborator first (for GitHub resources), then revokes the AccessFlow grant. |
| `POST /api/integrations/github/webhook` | GitHub signature | Raw GitHub JSON body and GitHub signature/event headers | Verifies HMAC SHA-256 and processes installation/repository events idempotently. |

Common responses include `401` for missing/invalid authentication or webhook signature, `403` for role denial, `404` for missing tenant-owned records, `409` for conflicting integration/grant state, and `502`/`503` for unavailable or unconfigured GitHub operations. Error responses do not include installation tokens or credentials.

## Postman walkthrough

1. Set `baseUrl` to `http://localhost:3000/api` and log in with `POST {{baseUrl}}/login` using `{ "email": "...", "password": "..." }`. Save `token` as a Postman variable and set the Bearer Token authorization on protected requests.
2. As an ADMIN, call `GET {{baseUrl}}/integrations/github/install`; open `installationUrl` in a browser and complete the GitHub installation. Postman cannot complete the GitHub browser redirect itself.
3. Call `GET {{baseUrl}}/integrations/github` and `POST {{baseUrl}}/integrations/github/sync`. Verify synced repositories and repeat sync to confirm stable resource counts.
4. As a member, call `PATCH {{baseUrl}}/me/github` with `{ "githubLogin": "your-github-login" }`. Submit a request using `POST {{baseUrl}}/access-requests` with a synced resource ID.
5. As an APPROVER or ADMIN, call `POST {{baseUrl}}/approval/{{requestId}}`. Then as ADMIN call `POST {{baseUrl}}/access-grants` with the request ID and future ISO expiry. Confirm the GitHub collaborator invitation/access in GitHub.
6. Call `PATCH {{baseUrl}}/access-grants/{{grantId}}/revoke` and confirm collaborator removal. For expiration, create a short-lived grant in a test repository and allow the cron job to reach the expiry time.
7. Try the install endpoint with a MEMBER token (expect `403`), use another organization's token to request the first organization's resource (expect `404`), and send an unsigned webhook request (expect `401`). To validate a successful webhook, generate a real GitHub App event after configuring the public webhook URL and secret.

## Database change

The additive migration `20261208120000_add_github_login` adds a nullable unique GitHub username to `User`, a GitHub username snapshot to `AccessGrant`, and integration status to `Integration`. Apply it from `backend` with `npx prisma migrate deploy` after verifying the target database. No existing rows are deleted. The migration was not applied during implementation because the configured PostgreSQL endpoint was unavailable from this environment.
