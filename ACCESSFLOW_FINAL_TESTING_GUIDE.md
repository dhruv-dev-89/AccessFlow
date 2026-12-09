# AccessFlow final testing and setup guide

This guide starts AccessFlow against a local PostgreSQL database, applies its committed migrations, prepares one account for each role, and walks through the request and GitHub workflows.

## 1. Configure local services

Install a supported Node.js release, npm, and PostgreSQL. Create a local development database, then configure `backend/.env` with:

```dotenv
DATABASE_URL="postgresql://<user>:<password>@localhost:5432/<database>?schema=public"
JWT_SECRET="<long-random-secret>"
FRONTEND_URL="http://localhost:5173"
PORT=3000
```

Use URL-encoded characters in the database URL if the password contains reserved URL characters. Keep real keys and passwords out of source control.

Configure the frontend in `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:3000/api
```

Install dependencies if they are not already installed:

```powershell
cd C:\Users\DHRUV\Desktop\CODING\Projects\Access-Flow\backend
npm install
cd ..\frontend
npm install
```

## 2. Apply database migrations

Start PostgreSQL, then run from the backend directory:

```powershell
cd C:\Users\DHRUV\Desktop\CODING\Projects\Access-Flow\backend
npx prisma validate
npx prisma migrate deploy
npx prisma generate
```

Migrations are additive. They add GitHub identity/integration data, the `SUPER_ADMIN` role, and request-to-approver assignment. The approver migration assigns existing requests to the earliest active approver in each organization when one exists.

## 3. Prepare test accounts

The seed script refuses to run in production and requires an explicit opt-in plus a loopback database host. In PowerShell, set the following variables for your current terminal, using your own names, emails, and passwords. Use unique emails and passwords at least 12 characters long.

```powershell
$env:ACCESSFLOW_ALLOW_TEST_SEED = "1"
$env:SEED_ORGANIZATION_NAME = "AccessFlow Local Test"
$env:SEED_SUPER_ADMIN_NAME = "Local System Admin"
$env:SEED_SUPER_ADMIN_EMAIL = "system-admin@example.test"
$env:SEED_SUPER_ADMIN_PASSWORD = "<your-12-character-or-longer-password>"
$env:SEED_ADMIN_NAME = "Local Organization Admin"
$env:SEED_ADMIN_EMAIL = "org-admin@example.test"
$env:SEED_ADMIN_PASSWORD = "<your-12-character-or-longer-password>"
$env:SEED_APPROVER_NAME = "Local Approver"
$env:SEED_APPROVER_EMAIL = "approver@example.test"
$env:SEED_APPROVER_PASSWORD = "<your-12-character-or-longer-password>"
$env:SEED_MEMBER_NAME = "Local Member"
$env:SEED_MEMBER_EMAIL = "member@example.test"
$env:SEED_MEMBER_PASSWORD = "<your-12-character-or-longer-password>"
npm run seed:test-users
```

The seed upserts those four accounts and the named organization. Run it only against a disposable local development database. It prints no credentials. Remove the opt-in setting when done:

```powershell
Remove-Item Env:ACCESSFLOW_ALLOW_TEST_SEED
```

## 4. Start the app

Use separate terminals:

```powershell
cd C:\Users\DHRUV\Desktop\CODING\Projects\Access-Flow\backend
node server.js
```

```powershell
cd C:\Users\DHRUV\Desktop\CODING\Projects\Access-Flow\frontend
npm run dev
```

Open `http://localhost:5173`. To verify the new member-first path, register a fresh account (registration no longer asks for an organization) and confirm it lands on the member dashboard. The seeded member account belongs to the test organization already; use a newly registered account to verify organization creation or joining.

## 5. Role and access workflow

- **SUPER_ADMIN:** inspect organizations and users, assign system roles, activate/deactivate accounts, and review system-wide audit logs.
- **ADMIN:** manage organization members and approvers, create resources, review organization requests, create grants after approval, revoke grants, and configure GitHub.
- **APPROVER:** review only requests assigned to that approver, then approve/reject and view their decision history.
- **MEMBER:** starts without an organization, can create one (which promotes that account to ADMIN) or request to join an existing organization. An organization admin approves or rejects the join request. Once joined, the member can browse resources, add a GitHub username, request access, and review request/grant state.

Register a fresh member, then either create an organization or request to join the seeded test organization. For a join request, sign in as the organization admin and open Join Requests to approve it; then refresh membership from the member dashboard. With a member in the organization, submit a resource request, approve or reject it as the approver, then sign back in as the admin. Approved requests appear in the grants screen; set an expiry in the future to grant access. Revoke a grant from the grants screen and verify the member sees its updated state.

## 6. GitHub App setup (optional)

For the GitHub workflow, configure the backend with `GITHUB_APP_ID`, `GITHUB_PRIVATE_KEY_PATH`, `GITHUB_APP_SLUG`, `GITHUB_INSTALL_STATE_SECRET`, and `GITHUB_WEBHOOK_SECRET`. The private key file must stay on the backend and outside version control. The state and webhook secrets must be long random values.

A GitHub App needs Repository Administration read/write and Metadata read permissions for repository discovery and collaborator management. Configure the App's Setup URL as:

```text
https://<public-backend-host>/api/integrations/github/callback
```

Configure its Webhook URL as:

```text
https://<public-backend-host>/api/integrations/github/webhook
```

Set the same webhook secret in GitHub and `GITHUB_WEBHOOK_SECRET`, and subscribe to `installation` and `installation_repositories`. GitHub requires a publicly reachable HTTPS backend for callbacks and webhooks; a local development run needs a developer-controlled HTTPS tunnel. In AccessFlow, an admin installs the App and syncs repositories. Members set their GitHub login and request repository access. Only an approved request can be granted; AccessFlow applies GitHub's `pull` permission. Revoking an active GitHub grant removes the collaborator before the grant is marked revoked.

More endpoint and failure-state details are in [backend/GITHUB_INTEGRATION.md](backend/GITHUB_INTEGRATION.md).

## 7. Verification notes

The frontend production build completed successfully. The configured PostgreSQL endpoint did not respond during implementation, so migrations, seeded-account login, tenant isolation against live records, and end-to-end GitHub events still need to be run in the local environment described above. The app's frontend lint command is currently affected by an installed ESLint package error (`./token-store` cannot be resolved); this is separate from the successful production build.
