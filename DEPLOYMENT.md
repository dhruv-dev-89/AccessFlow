# AccessFlow deployment

This repository is prepared for a Vercel frontend and a Render API/PostgreSQL database.

## Vercel frontend

1. Import the GitHub repository `dhruv-dev-89/AccessFlow` into Vercel.
2. Set the project root directory to `frontend` and keep the Vite framework preset. `frontend/vercel.json` contains the build/output settings and SPA rewrite so deep links such as `/member/dashboard` work on refresh.
3. Add `VITE_API_URL` as a production environment variable, using the Render API URL plus `/api`, for example `https://<render-api-host>/api`.
4. Deploy and note the final Vercel site URL.

## Render API and database

The root `render.yaml` defines an API web service and PostgreSQL database in Singapore. The API runs schema migrations before each deployment and exposes `/api/health`. It uses a generated JWT secret and a private database connection.

1. In Render, create a Blueprint from the same GitHub repository and select `render.yaml`.
2. Review the two Render resources before creation. The manifest selects a paid `0.5c-512mb` web instance and a paid `0.1c-256mb` PostgreSQL instance. Current published starting prices are approximately USD 7/month for the web service and USD 6/month for Postgres; storage, taxes, and workspace charges can change the bill. Do not create them without confirming the billing amount in Render.
3. After Render provides the API URL and Vercel provides the site URL, set `FRONTEND_URL` on the Render API service to the exact Vercel origin (no trailing slash), then redeploy.
4. Set `VITE_API_URL` on Vercel to `https://<render-api-host>/api` and redeploy the frontend.
5. Check `https://<render-api-host>/api/health`, then register a fresh account, create an organization, and verify the join/request flows.

The Render service and database are paid in this manifest because Render's free Postgres expires after 30 days, which is unsuitable for a persistent app database. Render's free web service also has cold-start limitations. The frontend can use Vercel's free Hobby plan for a personal project, subject to Vercel's current plan terms.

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
