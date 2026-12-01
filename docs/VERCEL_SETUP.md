# Vercel Deployment (Landing)

**Every merge to `main` goes live.** There is no staging or QA site for the landing page.

## Pipeline

| Event                  | Workflow          | Result                                                       |
| ---------------------- | ----------------- | ------------------------------------------------------------ |
| Pull request to `main` | `ci.yml`          | Audit, lint, type check, tests and build (required to merge) |
| Push to `main`         | `deploy-prod.yml` | Type check, lint, then build once and deploy to production   |

`deploy-prod.yml` builds with `vercel build --prod` and uploads that output with `vercel deploy --prebuilt --prod`. Don't switch it back to a plain `vercel deploy`: that rebuilt remotely and mixed asset hashes from two builds, which left the site without styles (October 2026).

## Checking a change before it ships

Because merging deploys straight away, check visual changes before merging:

- **On this computer:** `npm run generate`, then serve `.output/public`.
- **On a phone:** serve `.output/public` on the local network (for example `python3 -m http.server 4333 --bind 0.0.0.0`) and open `http://<computer's Wi-Fi IP>:4333` on the phone.

## Vercel projects

- **Production:** `recruiting-compass-landing-production`, serving `therecruitingcompass.com`.
- A `recruiting-compass-landing-staging` project still exists, but nothing deploys to it.

Environment variables live in the Vercel project (**Settings → Environment Variables**; see `.env.example`). `vercel pull` fetches them at build time, so a variable added after a deploy needs a new deploy to take effect.

## GitHub secrets

| Secret                   | Value                                                             |
| ------------------------ | ----------------------------------------------------------------- |
| `VERCEL_TOKEN`           | A token from [Vercel → Tokens](https://vercel.com/account/tokens) |
| `VERCEL_ORG_ID`          | The Vercel team ID (`team_…`)                                     |
| `VERCEL_PROJECT_ID_PROD` | The production project's ID                                       |
| `SLACK_WEBHOOK_URL`      | Optional; deploy success and failure notifications                |
