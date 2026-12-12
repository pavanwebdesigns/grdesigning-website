# Deploy

Hostinger Git is **not** used any more. GitHub Actions builds `dist/`, keeps a copy on `deploy-staging` / `deploy-production` (history + rollback), then uploads `dist/` to each site over FTP and proves the new build is live via `/version.json`.

## Staging

- **Trigger:** push to `main` (or Actions → **Deploy staging** → Run).
- **Environment:** GitHub Environment `staging`.
- **Site:** `https://gr.iampavan.com`
- Build uses `PUBLIC_SITE_ENV=staging` and drafts on. Staging footer shows `build <short sha> · <date>`.
- If FTP secrets are missing, the job warns and skips upload (branch publish still runs).

## Production

- **Trigger:** Actions → **Deploy production** → Run workflow (optional input `ref`, default `main`). Also runs on version tags `v*`.
- **Environment:** GitHub Environment `production`.
- **Site:** `https://grdesigning.com`
- Build uses `npm run build:prod` (image + production + placeholder guards). No visible build stamp.
- FTP secrets are **required** — missing secrets fail the job.

### Rollback

Run **Deploy production** with `ref` set to the last good commit SHA (the source commit on `main`, not a `deploy-production` orphan tip). That rebuilds and FTPs that tree.

## Secrets & variables (names only)

Per environment (`staging` / `production`), same names:

| Name | Kind | Notes |
|------|------|--------|
| `FTP_SERVER` | secret | required — Hostinger FTP **hostname or IP** (schemes/paths stripped). IPs skip DNS preflight; staging FTPS uses `security: loose` for cert name mismatch. |
| `FTP_USERNAME` | secret | required |
| `FTP_PASSWORD` | secret | required |
| `FTP_SERVER_DIR` | secret | optional, default `./` (must end with `/`) |
| `FTP_PROTOCOL` | secret | optional, default `ftps` (`ftp` only if ftps fails) |
| `SITE_URL` | variable | staging `https://gr.iampavan.com` · production `https://grdesigning.com` |

Repo-level (production build): `ENQUIRY_FROM` (secret), `PUBLIC_GA4_ID` (variable).

A wrong-server guard aborts FTP unless `SITE_URL` matches the environment above.

## version.json

Every build writes `dist/version.json`:

```json
{ "sha": "<full git sha>", "env": "staging|production", "builtAt": "<ISO time>" }
```

After FTP, the workflow fetches `${SITE_URL}/version.json` (no-cache, up to 6 tries) and passes only when `sha` equals this run’s commit. Green means the new build is on the live server.

## Branches (not live traffic)

- `deploy-staging` / `deploy-production` — published `dist/` snapshots for history and rollback reference.
- Do **not** point Hostinger Git at these branches for live deploys any more.
