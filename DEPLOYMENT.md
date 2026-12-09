# AccessFlow deployment

This repository is prepared for a Vercel frontend, a Render API, and a Neon PostgreSQL database.

## Vercel frontend

1. Import the GitHub repository `dhruv-dev-89/AccessFlow` into Vercel.
2. Set the project root directory to `frontend` and keep the Vite framework preset. `frontend/vercel.json` contains the build/output settings and SPA rewrite so deep links such as `/member/dashboard` work on refresh.
3. Add `VITE_API_URL` as a production environment variable, using the Render API URL plus `/api`, for example `https://<render-api-host>/api`.
4. Deploy and note the final Vercel site URL.

## Render API and database

The root `render.yaml` defines a free Render API service in Ohio, near the Neon database region. It runs Prisma migrations at startup and exposes `/api/health`. It uses a generated JWT secret and reads `DATABASE_URL` from Neon.

1. In Render, create a Blueprint from the same GitHub repository and select `render.yaml`.
2. Set the `DATABASE_URL` environment variable to the Neon connection string, then apply the Blueprint.
3. Set `VITE_API_URL` on Vercel to `https://<render-api-host>/api` and redeploy the frontend.
4. Check `https://<render-api-host>/api/health`, then register a fresh account, create an organization, and verify the join/request flows.

The API is on Render's free plan, which sleeps after 15 minutes without traffic and can take about one minute to wake up. Neon Free currently includes 100 compute hours and 1 GB of storage per project; service may be constrained after free quotas are reached. The frontend can use Vercel's free Hobby plan for a personal project, subject to Vercel's current plan terms.

## GitHub App (optional until credentials are set)

Add these values as secrets/environment variables to the Render API service; never commit them or send them in chat:

- `GITHUB_APP_ID`
- `GITHUB_APP_SLUG`
- `GITHUB_PRIVATE_KEY_BASE64` (base64 of the GitHub App PEM; the backend also supports the existing private-key file path locally)
- `GITHUB_INSTALL_STATE_SECRET`
- `GITHUB_WEBHOOK_SECRET`

Set the GitHub App Setup URL to `https://<render-api-host>/api/integrations/github/callback` and Webhook URL to `https://<render-api-host>/api/integrations/github/webhook`. The webhook secret in GitHub must match `GITHUB_WEBHOOK_SECRET`. Subscribe to `installation` and `installation_repositories`.

## Local checks before publishing

From `frontend`, run `npm run build`. From `backend`, run `npx prisma validate` and `npm run build`. The deployed database starts empty; the deployment migration does not copy local development data or seed public accounts.
