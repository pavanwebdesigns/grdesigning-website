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

## Stack

Astro (static) · Tailwind CSS v4 · TypeScript strict · GSAP + Lenis · self-hosted fonts (@fontsource-variable)
