```powershell
node .\prisma\provision-super-admin.js
```

It prompts for an email and password. Password entry is hidden. If that email already belongs to an account, it requires an explicit confirmation before changing the account’s role, organization assignment, and password.

### Optional deployment

The root `render.yaml` defines a Render backend service and runs `prisma migrate deploy` on startup. Vercel’s project root should be `frontend`; set `VITE_API_URL` to the deployed backend URL ending in `/api`. See [DEPLOYMENT.md](DEPLOYMENT.md) for the repository’s current deployment notes.

## Environment variables

Set secrets in the backend environment or its local `.env`; the tracked [backend/.env.example](backend/.env.example) contains placeholders only.

| Variable | Required when | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Always | PostgreSQL connection string used by Prisma. |
| `JWT_SECRET` | Always | Signs and verifies AccessFlow JWTs. Use a long random value. |
| `PORT` | Optional | Backend listening port; defaults to `3000`. |
| `FRONTEND_URL` | Optional locally; required for deployed browser origins | Comma-separated allowed frontend origins for API CORS and GitHub callback redirects. |
| `VITE_API_URL` | Frontend | API base URL, including `/api`; defaults to `http://localhost:3000/api`. |
| `SMTP_HOST` | Email OTP flows | SMTP server host. |
| `SMTP_PORT` | Email OTP flows | SMTP port; port 465 uses TLS, other configured ports use SMTP transport with STARTTLS when available. |
| `SMTP_USER` | Email OTP flows | SMTP account username. |
| `SMTP_PASS` | Email OTP flows | SMTP account password or provider-issued credential. |
| `SMTP_FROM` | Email OTP flows | Verified sender address/name used for OTP email. |
| `OTP_HASH_SECRET` | Email OTP flows | Separate random secret, at least 32 bytes, used to HMAC-hash OTPs. Do not reuse `JWT_SECRET`. |
| `GITHUB_APP_ID` | GitHub integration | GitHub App identifier. |
| `GITHUB_APP_SLUG` | Starting GitHub installation | GitHub App URL slug. |
| `GITHUB_PRIVATE_KEY_BASE64` | GitHub integration in hosted environments | Base64-encoded GitHub App private key. Preferred for hosted deployment. |
| `GITHUB_PRIVATE_KEY_PATH` | Alternative for local GitHub integration | Path to a local GitHub App PEM private key. Keep the file out of version control. |
| `GITHUB_PRIVATE_KEY` | Alternative local configuration | Inline PEM private key; use a secrets manager/environment variable and never commit it. |
| `GITHUB_INSTALL_STATE_SECRET` | GitHub installation flow | Random secret used to sign and validate installation state. |
| `GITHUB_WEBHOOK_SECRET` | GitHub webhooks | Shared webhook secret used to verify GitHub’s HMAC signature. |

OTP configuration is optional for starting the API, but signup verification and forgot-password emails will not work until SMTP and `OTP_HASH_SECRET` are configured. Never put real secrets in the README, frontend build variables, or source control.

## GitHub App setup

GitHub integration is optional. Configure the app only if organizations will sync repositories or use GitHub collaborator provisioning.

1. Create a GitHub App and provide its App ID, slug, and private key to the backend environment. Use `GITHUB_PRIVATE_KEY_BASE64` for hosted deployment or a protected local PEM path during development.
2. Grant **Repository administration: Read and write** and **Metadata: Read-only** permissions. The current repository synchronization and collaborator-management implementation uses these permissions.
3. Set the App **Setup URL** to `https://<backend-host>/api/integrations/github/callback` and the **Webhook URL** to `https://<backend-host>/api/integrations/github/webhook`.
4. Configure the same random webhook secret in GitHub and `GITHUB_WEBHOOK_SECRET`. Subscribe to `installation` and `installation_repositories` events.
5. Have an organization owner install the App and approve its requested permissions. An AccessFlow ADMIN then connects it from the organization Resources page and can sync repositories.

The app creates installation tokens through Octokit instead of storing a long-lived installation token. For an organization repository, the current grant call requests GitHub’s `pull` permission. AccessFlow does not currently offer selectable GitHub permission levels. GitHub invitations must be accepted by invitees. Disconnecting in AccessFlow does not uninstall the GitHub App; review [backend/GITHUB_INTEGRATION.md](backend/GITHUB_INTEGRATION.md) for webhook, disconnect, and failure behavior.

## Project structure

```text
AccessFlow/
├── backend/
│   ├── prisma/
│   │   ├── migrations/                 # Additive PostgreSQL migrations
│   │   ├── schema.prisma               # Users, organizations, resources, requests, grants, logs, OTPs
│   │   └── provision-super-admin.js    # Manual privileged-account provisioning
│   ├── src/
│   │   ├── controllers/                # Auth, requests, approvals, grants, GitHub, audit, users
│   │   ├── jobs/                       # Grant expiry and expired-OTP cleanup
│   │   ├── lib/                        # Prisma client and PostgreSQL adapter
│   │   ├── middlewares/                # Authentication and OTP rate limiting
│   │   ├── routes/                     # Express REST routes
│   │   └── services/                   # GitHub App and SMTP email services
│   ├── .env.example
│   ├── prisma.config.ts
│   └── server.js
├── frontend/
│   ├── public/                         # Public UI assets
│   ├── src/
│   │   ├── components/                 # Shared UI, navigation, and integration panels
│   │   ├── layout/                     # Authenticated dashboard shell
│   │   ├── lib/                        # API client and auth context
│   │   ├── pages/                      # Member, approver, admin, and platform screens
│   │   └── routes/                     # Role-protected application routes
│   ├── vercel.json                     # Vite output and SPA rewrite
│   └── vite.config.js
├── render.yaml                         # Render API service configuration
├── DEPLOYMENT.md
├── ACCESSFLOW_FINAL_TESTING_GUIDE.md
└── README.md
```

## Security

- Passwords are hashed with bcrypt. Login uses JWTs; protected backend routes reload the user from PostgreSQL and enforce active status, role, and organization scope.
- Public registration has no role selector. The verified signup flow explicitly creates only `MEMBER` accounts. `SUPER_ADMIN` is provisioned manually.
- OTP values are generated with Node’s cryptographic random source and stored as HMAC hashes, expire after five minutes, are single-use, and allow a limited number of attempts. Generation has a 60-second cooldown and OTP routes have IP-based rate limits.
- Forgot-password responses do not disclose whether an email is registered. Password changes require a verified OTP and a short-lived, single-use reset challenge.
- GitHub App installation state and webhooks are signed and verified. The app private key and webhook secret belong only in backend secrets. Installation tokens are generated for GitHub API calls.
- Access requests, grants, revocations, and audit queries are checked against the authenticated organization or user in backend code.

The OTP IP limiter uses in-process memory; use a shared store if deploying multiple API instances and requiring globally coordinated rate limits.

## Future improvements

- Add automated integration tests for tenant isolation, GitHub webhook events, and role-specific approval rules.
- Move OTP rate-limit counters to a shared store for horizontally scaled deployments.
- Add configurable multi-step approval policies and organization-defined access levels.
- Add verified email-change and account recovery management flows.
- Add operational metrics and alerts for failed GitHub provisioning, email delivery, and expiry retries.

## Author

- **Name:** `<Your name>`
- **GitHub:** `<Your GitHub profile>`
- **LinkedIn:** `<Your LinkedIn profile>`
- **Contact:** `<Your preferred contact>`
