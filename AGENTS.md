# AGENTS.md — rules for Cursor (read before every task)

Project: GR Designing studio website (grdesigning.com). Full spec: `docs/PROJECT_SPEC.md`. Phase prompts: `docs/CURSOR_PROMPTS.md`.

## Roles
- Architect/spec: Claude. Developer: Cursor. Owner: Pavan. Design sign-off: Kiran (GR Designing).
- Do NOT change decisions in the spec on your own. If something in the spec is unclear or wrong, stop and write the question in `docs/OPEN_QUESTIONS.md`.

## Stack (fixed)
- Astro (latest stable), static output only (`output: 'static'`). No SSR.
- Tailwind CSS v4 via `@tailwindcss/vite`. Design tokens live in `src/styles/tokens.css` (CSS custom properties) and are mapped into Tailwind `@theme`.
- TypeScript strict.
- Animation: GSAP (+ ScrollTrigger, SplitText) and Lenis. Nothing else (no Framer Motion, no AOS, no jQuery, no Swiper unless spec says).
- Content: Astro content collections (`src/content/work`, `src/content/services`, `src/content/testimonials`) with zod schemas.
- Fonts: self-hosted via @fontsource packages. No Google Fonts CDN link.
- Images: `astro:assets` (`<Image>` / `<Picture>`), AVIF + WebP, explicit width/height.

## Safety rules
- NEVER delete or empty existing files/components unless the prompt explicitly says "delete". If a prompt limits scope ("do ONLY X"), leave everything else untouched.
- Before starting any phase, check `git status`. Uncommitted changes ONLY inside `docs/` or `AGENTS.md` are Claude's spec updates: commit them first yourself as `docs: spec update` and continue. Any other uncommitted change → STOP and ask Pavan to commit first.
- After ANY dependency change: `rm -rf node_modules && npm ci` must pass locally before committing. If it fails, regenerate the lockfile (`rm -rf node_modules package-lock.json && npm install`).

## Code rules
- Components in `src/components/` (PascalCase `.astro`). One component = one job.
- No hardcoded colours, font sizes or spacing in components — only tokens / Tailwind theme values.
- All animation code in `src/scripts/motion/`. Every animation MUST have a `prefers-reduced-motion: reduce` fallback (content fully visible, no movement).
- Content must be visible without JavaScript (no `opacity:0` in CSS that only JS removes; set initial states from JS).
- Semantic HTML, one `<h1>` per page, visible focus styles, keyboard-usable menu, alt text on every meaningful image.
- Never invent client names, logos, numbers, testimonials or results. Use content marked `PLACEHOLDER` until real content arrives.
- Never write internal notes into public copy; use `[CONFIRM …]` markers only.
- Keep JS budget: total JS on any page ≤ 90 KB gzipped.
- After each phase: run `npm run build` with zero errors and zero warnings, then update `docs/CHANGELOG.md`.

## Facts rule (added 3 Dec 2026 after two invented case-study challenges)
- Challenge / Approach / Outcome / year / role / numbers in `src/content/work/*` must come ONLY from `docs/CASE_STUDIES.md`, `docs/CASE_STUDY_COPY.md`, the prompt text, or the project's own code/git history. If a fact is missing, write `[CONFIRM <what>]` — never write a plausible story.
- In every report, list any field you filled with `[CONFIRM …]`.

## UI8 MCP rules (added 3 Dec 2026)
- The repo must be PRIVATE before any UI8 file is committed (raw UI8 files in a public repo = redistribution, breaks the licence). If `git remote` points to a public repo, stop and ask Pavan.
- In THIS repo, UI8 may be used only for: (a) one outline icon pack, (b) reading `ui8_craft_guide` / `ui8_design_guide` as review checklists, (c) studying a product with `ui8_product_reference` for component details. NOT allowed here: copying a kit's page layouts, RAW stock photos (spec D12), illustration/3D packs.
- Before any download: `ui8_product_contents` first, then `ui8_fetch_product` with `include` globs (only the files needed) — max 2 product fetches per task (they count against Pavan's daily limit). Put files in `src/assets/vendor/ui8/<product-slug>/` and keep the generated `.ui8-source.json`.
- Our design system wins: UI8 code/components must be converted to our tokens (`tokens.css`), fonts and spacing — never import a kit's own CSS/theme wholesale.
