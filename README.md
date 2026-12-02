# GR Designing — studio website

Custom Astro site for [grdesigning.com](https://grdesigning.com). Spec: `docs/PROJECT_SPEC.md`. Agent rules: `AGENTS.md`.

## Requirements

- Node **24 LTS** (see `.nvmrc`; `engines` still allows `>=22.12.0`)
- npm 11+

```bash
nvm use   # or: nvm install
npm install
```

## Commands

| Command           | What it does                          |
| ----------------- | ------------------------------------- |
| `npm run dev`     | Dev server (local preview)            |
| `npm run build`   | Static production build → `dist/`     |
| `npm run preview` | Serve the production build locally    |

## Folder structure

```
src/
  components/     # UI (PascalCase .astro)
  layouts/        # BaseLayout
  pages/          # Routes
  content/        # work / services / testimonials collections
  data/           # site.ts config
  lib/            # content helpers (publish filters)
  scripts/motion/ # GSAP + Lenis
  styles/         # tokens.css, fonts.css, global.css
  assets/         # images, logos
public/           # favicon, .htaccess, og-default.jpg (robots.txt is generated)
docs/             # spec, prompts, changelog, open questions
```

## Deploy

Static output → `dist/`. Build: `npm run build`. Node **24** for local/CI (see `.nvmrc`); `engines.node` remains `>=22.12.0`. Hostinger Git deploy only copies files — it does **not** run `npm run build` — so CI builds and publishes `dist/` to a separate branch.

| Environment | Env vars | Notes |
| --- | --- | --- |
| **Staging** (Kiran review) | `PUBLIC_SITE_ENV=staging`, `PUBLIC_INCLUDE_DRAFTS=true` | `noindex`, `robots.txt` Disallow all, no sitemap, staging pill, draft work visible; GA disabled |
| **Production** | neither set (or `PUBLIC_SITE_ENV=production`); optional `PUBLIC_GA4_ID` | Indexed; drafts hidden unless `permissionConfirmed` / verified; GA4 loads after `load`/idle when ID set |

Example staging build locally:

```bash
PUBLIC_SITE_ENV=staging PUBLIC_INCLUDE_DRAFTS=true npm run build
```

### Staging on Hostinger

1. Push to `main` → GitHub Actions workflow **Deploy staging** (`.github/workflows/deploy-staging.yml`) runs `npm ci` + staging build and publishes `dist/` to branch **`deploy-staging`** as normal (fast-forward) commits (`GITHUB_TOKEN` only — no FTP secrets).
2. In hPanel: create a staging subdomain (e.g. `gr.iampavan.com`).
3. hPanel → Advanced → Git: repo `git@github.com:pavanwebdesigns/grdesigning-website.git`, branch **`deploy-staging`**, directory = the subdomain folder. Add Hostinger’s SSH key as a read-only GitHub Deploy key. Enable Auto Deployment and copy the webhook URL from hPanel → Git → Auto Deployment.
4. GitHub repo → Settings → Secrets and variables → Actions → New repository secret: name **`HOSTINGER_WEBHOOK_URL`**, value = that webhook URL. The workflow waits ~10s after publishing, then `POST`s the hook so Hostinger pulls without a manual Deploy. If the secret is missing, Actions logs a warning and Hostinger may need a manual Deploy.
5. After the first green Actions run (or one manual Deploy), open the subdomain — the **STAGING — not the live site** pill must show.

Production (`grdesigning.com`) stays with Kiran until decided (see spec D7). Keep existing MX/email DNS.

## Stack

Astro (static) · Tailwind CSS v4 · TypeScript strict · GSAP + Lenis · self-hosted fonts (@fontsource-variable)
