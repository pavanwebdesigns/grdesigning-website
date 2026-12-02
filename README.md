# GR Designing — studio website

Custom Astro site for [grdesigning.com](https://grdesigning.com). Spec: `docs/PROJECT_SPEC.md`. Agent rules: `AGENTS.md`.

## Requirements

- Node **22 LTS** (see `.nvmrc`)
- npm 10+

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
public/           # favicon, robots.txt, og-default.jpg
docs/             # spec, prompts, changelog, open questions
```

## Deploy

Static output → `dist/`. Build: `npm run build`. Node **22** (see `.nvmrc` / `engines`).

| Environment | Env vars | Notes |
| --- | --- | --- |
| **Staging** (Kiran review) | `PUBLIC_SITE_ENV=staging`, `PUBLIC_INCLUDE_DRAFTS=true` | `noindex`, `robots.txt` Disallow all, no sitemap, staging pill, draft work visible |
| **Production** | neither set (or `PUBLIC_SITE_ENV=production`) | Indexed; drafts hidden unless `permissionConfirmed` / verified |

Example staging build locally:

```bash
PUBLIC_SITE_ENV=staging PUBLIC_INCLUDE_DRAFTS=true npm run build
```

Vercel: Framework Astro → Output `dist` → set the staging env vars on the staging project only.

## Stack

Astro (static) · Tailwind CSS v4 · TypeScript strict · GSAP + Lenis · self-hosted fonts (@fontsource-variable)
