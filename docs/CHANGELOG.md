# Changelog

## Phase 1 — Foundation (2 Dec 2026)

Scaffolded the Astro static site in the repo root and wired the design-system / layout foundation.

- Astro 7 (static, `trailingSlash: 'always'`), TypeScript strict, `.nvmrc` → Node 22
- Tailwind CSS v4 via `@tailwindcss/vite`; tokens in `src/styles/tokens.css` mapped with `@theme inline` in `global.css`
- Self-hosted Latin fonts: Bricolage Grotesque + Manrope (`font-display: swap`), display font preloaded
- Components: `SEO`, `Header`, `MobileMenu`, `Footer`, `Container`, `Section`, `Button`, `WhatsAppButton`; layout: `BaseLayout`
- Site config: `src/data/site.ts` (contact + nav; PLACEHOLDER values where blocked)
- Content collections (`work`, `services`, `testimonials`) + publish helpers in `src/lib/content.ts`
- 2 PLACEHOLDER work entries, 3 services, 1 unverified testimonial (excluded from render)
- Routes for every URL in the sitemap, plus `@astrojs/sitemap` (`site: https://grdesigning.com`)
- Motion bootstrap: Lenis (desktop / non-touch / no reduced-motion) + GSAP `matchMedia` demo `[data-reveal]` on H1s
- Skip link, `:focus-visible` styles, global `prefers-reduced-motion` CSS
- `npm run build` — zero errors, zero warnings
