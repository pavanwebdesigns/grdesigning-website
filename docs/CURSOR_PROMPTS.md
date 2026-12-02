# Cursor prompts (run one phase at a time, in Agent mode)

---

## PHASE 1 — Foundation

Read `AGENTS.md` and `docs/PROJECT_SPEC.md` fully before starting. Follow them strictly. This is Phase 1 (Foundation) from section 9 of the spec. Do only Phase 1.

1. Scaffold an Astro project in the CURRENT folder (do not create a sub-folder; keep `AGENTS.md` and `docs/`). Use the latest stable Astro, TypeScript strict, Node 22 LTS. Add `.nvmrc`, `.gitignore`, `README.md` (how to run, build, folder structure).
2. Add Tailwind CSS v4 using `@tailwindcss/vite`. Create `src/styles/tokens.css` with every token from spec section 5 (colours, type scale with clamp, spacing, radius, motion eases/durations) as CSS custom properties, and map them into Tailwind's `@theme` in `src/styles/global.css`.
3. Fonts: install `@fontsource-variable/bricolage-grotesque` and `@fontsource-variable/manrope`, Latin subset only, `font-display: swap`.
4. Create components (spec section 6): `BaseLayout`, `SEO`, `Header`, `MobileMenu`, `Footer`, `Container`, `Section`, `Button` (variants primary / secondary / ghost; `magnetic` prop wired later in Phase 2), `WhatsAppButton`.
   - Header: sticky, hide on scroll down / show on scroll up, transparent-over-hero option via prop, "Start a project" as a Button.
   - MobileMenu: full-screen overlay, focus trap, Esc closes, body scroll lock, `aria-expanded` on toggle.
   - Footer: contact details from a single `src/data/site.ts` config (name, phone, WhatsApp, email, address, socials, foundingYear = PLACEHOLDER). No map iframe.
   - SEO: title template "%s — GR Designing", description, canonical, Open Graph, Twitter card, JSON-LD slot.
5. Content collections (`src/content.config.ts`) with zod schemas exactly as in spec section 8 for `work`, `services`, `testimonials`. Add 2 sample `work` entries and 3 `services` entries with text clearly marked PLACEHOLDER and simple placeholder images. Production build must exclude work with `permissionConfirmed: false` and testimonials with `verified: false` (add a helper for this).
6. Create every route in spec section 3 as a simple placeholder page using BaseLayout + SEO (H1 + one paragraph), including dynamic `/work/[slug]/` and `/services/[slug]/` from collections, `404`, `privacy`. Add `@astrojs/sitemap` with `site: 'https://grdesigning.com'`.
7. Motion bootstrap in `src/scripts/motion/`: install `gsap` and `lenis`. Create `lenis.ts` (desktop + non-touch + no reduced-motion only; synced with GSAP ticker and ScrollTrigger; `gsap.ticker.lagSmoothing(0)`), and `index.ts` that uses `gsap.matchMedia()` with a reduced-motion branch. Add one demo reveal (`data-reveal` attribute: fade + rise 24px, once) applied to page H1s, to prove the pipeline works. Content must be visible with JS disabled.
8. Add a skip link, visible focus styles, and `prefers-reduced-motion` global CSS.
9. Run `npm run build` — fix until zero errors and zero warnings. Update `docs/CHANGELOG.md` with what you did. If anything in the spec was unclear, write it in `docs/OPEN_QUESTIONS.md` instead of guessing.

When finished, reply with: files created, any deviations from spec and why, and the exact commands to run locally.

---

## PHASE 2 — Home page + 2D motion

Read `AGENTS.md`, then `docs/PROJECT_SPEC.md` (especially §0.1 concept, §4.1 Home, §5, §7, §7.1), then the "Answers" block in `docs/OPEN_QUESTIONS.md`. Do Step 0, then Phase 2. Do not start Phase 3.

### Step 0 — Phase 1 fixes
1. Apply all answers in `docs/OPEN_QUESTIONS.md` (services schema fields, drafts flag + DRAFT badge, real contact details in `src/data/site.ts`, `engines`).
2. Fonts: add `@fontsource/jetbrains-mono` (weight 400, Latin only) as `--font-mono` token + Tailwind `font-mono`. Create `SectionLabel.astro`: tiny uppercase mono label like `01 — Selected work` (0.75rem, tracking 0.08em, muted colour).
3. Motion architecture refactor (`src/scripts/motion/`):
   - `gsap.ts`: import gsap and register ScrollTrigger, SplitText, DrawSVGPlugin ONCE. Every other module imports gsap from here.
   - One file per feature (`hero.ts`, `reveals.ts`, `services-stack.ts`, `process.ts`, `counters.ts`, `cursor.ts`, `magnetic.ts`, `marks.ts`). Each exports `init(conditions)` and returns a cleanup function. `index.ts` runs ONE `gsap.matchMedia()` with conditions `{ isDesktop: '(min-width: 1024px)', isFinePointer: '(pointer: fine)', reduceMotion: '(prefers-reduced-motion: reduce)' }` and calls each module only if its elements exist on the page.
   - Remove the global `ScrollTrigger.getAll().forEach(kill)` calls (matchMedia revert handles cleanup) and remove all `astro:page-load` listeners (we use full page loads, no ClientRouter).
4. No-flash pattern: inline script in `<head>` adds class `js` to `<html>`. Elements that animate in are hidden ONLY under `.js` (CSS), so no-JS users see everything. Safety net: a CSS animation makes `.js` hidden elements visible after 1.5s if GSAP never ran.
5. Header on Home: `position: fixed` overlay when `transparentOverHero` (hero sits underneath; hero gets top padding = header height). Other pages keep sticky.

### Phase 2 — Home sections (spec §4.1), in this order
Build each section as its own component in `src/components/home/`. All copy/content comes from `src/data/home.ts` (headline, sub-line, CTAs, process steps, stats with `verified` flag, client logos list with `verified` flag), work from `getFeaturedWork()`, services from `getServices()`, testimonials from `getPublishableTestimonials()`. Respect the drafts flag everywhere.

1. **Hero** — H1 (option A) with a hand-drawn SVG underline under the word "enjoy" (M13), sub-line, 2 CTAs (primary "Start a project" magnetic; secondary "See our work"), meta row with mono labels (`Since {year} · Hyderabad · {N}+ projects`, hide any item that is PLACEHOLDER/unverified unless drafts flag). Right/below: `HeroVisual.astro` — a reserved aspect-ratio box (desktop 4:5 right column, mobile 16:10 below text) that shows a poster image via `astro:assets` (`loading="eager"`, `fetchpriority="high"`) and accepts optional `webm`/`mp4` props for the Stage A 3D loop (spec §7.1): `<video autoplay muted loop playsinline poster>`; with reduced motion show poster only. For now use a neutral placeholder poster (soft clay-like gradient shapes, AVIF ≤ 120 KB).
2. **Selected work** — SectionLabel `01 — Selected work`, large alternating cards (`ProjectCard.astro`: cover, client, title, service tags, year in mono). Desktop hover: image scale 1.04 + cursor-follow pill "View case study" (`cursor.ts`, `gsap.quickTo`, pointer:fine only). Link to `/work/`. Hide section if zero items.
3. **Clients marquee** — `LogoMarquee.astro`, CSS-only infinite marquee (duplicate list with `aria-hidden="true"`), greyscale → colour on hover, pauses on hover and with reduced motion. Hide if < 6 verified logos (drafts flag shows grey "LOGO" placeholder boxes — never invent client names).
4. **Services** — dark section (ink background). `ServiceStack.astro`: 3 cards; ≥1024px pinned stacking cards (ScrollTrigger pin, each card scales to 0.95 as the next one covers it); < 1024px plain list. Each card: number in mono, title, 1-line intro, 3–4 includes, link to the service page, inline SVG icon.
5. **Process** — 5 steps (Discover → Define → Design → Build → Launch & Grow). Desktop: horizontal row with an SVG line drawn by scroll (DrawSVG, `scrub: true`); mobile: vertical list with a static line.
6. **Numbers** — max 4 stats, count-up once (`counters.ts`); final numbers are in the HTML for no-JS. Hide section if no verified stats.
7. **Testimonials** — `TestimonialSlider.astro`: CSS scroll-snap track + prev/next buttons (no autoplay, no slider library), keyboard accessible, `aria-roledescription="carousel"`. Hide if < 3 verified (drafts flag shows placeholders with DRAFT badge).
8. **About teaser** — image placeholder (real team photo later), 2-line story, link to `/about/`.
9. **Final CTA** — dark section, huge display text "Have a project in mind?" with a hand-drawn circle mark (M13) around "project", magnetic primary button, WhatsApp link.
10. Footer stays from Phase 1 (update with real contact details).

### Motion (spec §7, this phase): M1, M2, M4, M5, M6, M7, M8, M9, M11, M13
- M1 hero: `SplitText` with `type: 'lines'`, `mask: 'lines'`, `autoSplit: true` + `onSplit` (re-split on resize); lines from `yPercent: 100` to 0, stagger 0.08, 0.9s, `power4.out`. Start immediately on DOMContentLoaded (no ScrollTrigger). Do NOT animate the H1's opacity (it is likely the LCP element).
- M2 section headings: same line reveal, 0.6s, ScrollTrigger `start: 'top 85%'`, `once: true`.
- M9 magnetic: max 8px pull, pointer:fine + desktop only.
- M13 marks: DrawSVG `0% → 100%`, 0.8s, once, when in view (hero mark plays after the title finishes).
- Reduced motion: no transforms, no pinning, no scrub, no marquee movement; everything visible and static.
- Animate only transform / opacity (and the SVG stroke). No Lottie in this phase.

### Acceptance
- `npm run build`: zero errors, zero warnings, with and without `PUBLIC_INCLUDE_DRAFTS=true`.
- JS on Home ≤ 90 KB gzipped total — report the exact gz size of every JS file in `dist/_astro`.
- No horizontal overflow at 375, 768, 1024, 1440px widths. Keyboard: every interactive element reachable with visible focus.
- With JS disabled: all content visible. With reduced motion: all content visible, no movement.
- Update `docs/CHANGELOG.md`. Unclear points go to `docs/OPEN_QUESTIONS.md`.

When finished, reply with: files created/changed, JS gz sizes, any deviation from spec and why, and anything you could not test.

---

## PHASE 2.1 — Fixes from code review (Claude, 2 Dec 2026)

Read `AGENTS.md`. Fix ONLY the items below. Do not change anything else.

1. **Hero SplitText (`src/scripts/motion/hero.ts`)**
   - In `onSplit`, RETURN the `gsap.from(...)` tween (so SplitText's `autoSplit` reverts/syncs it on re-split instead of replaying or stacking animations on resize/font load). Remove the outer `run()` wrapper; create the split once.
   - The underline mark must draw only ONCE (guard with a flag), not on every re-split.
   - Line masks currently clip descenders (g, y, p) and the hand-drawn underline, because `line-height` is 0.95 and the underline sits at `top: 90%`. Give the split lines a class (e.g. `linesClass: 'hero-line'`), check in the GSAP SplitText docs what class the mask wrapper gets, and give the mask wrappers `padding-bottom: 0.25em; margin-bottom: -0.25em;` so nothing is clipped and layout does not shift.
2. **Magnetic buttons (`Button.astro`)** — remove `transform` from the CSS `transition` list (keep background/colour/border). GSAP owns `transform` on magnetic buttons; a CSS transition on transform makes the pull laggy/jittery.
3. **Services stack** — replace the container pin with per-card sticky stacking:
   - ≥ 1024px and no reduced motion: each `[data-service-card]` is `position: sticky; top: calc(var(--header-height) + var(--space-6) + index * 1.5rem)` (set index via a CSS custom property `--i` from the template). Add enough bottom margin between cards so stacking is visible.
   - GSAP only scrubs the *previous* card: `scale: 0.95` and a slight dim (`filter: brightness(0.85)` or an overlay opacity) while the next card scrolls over it. No `pin` anywhere in this section.
   - < 1024px or reduced motion: normal stacked list, no sticky, no transforms.
4. **HeroVisual (`src/components/home/HeroVisual.astro`)** — prepare for the Stage A video correctly:
   - Always render the poster `<Picture>` as the visible base layer (it is the LCP element; keep `loading="eager"` + `fetchpriority="high"`). Never render a hidden eager image.
   - When `webm`/`mp4` exist: video sits absolutely on top with `opacity: 0`, fades in (0.4s) on the `playing` event. With reduced motion: do not play the video (no `autoplay` attribute; JS starts playback only if motion is OK) and keep it hidden.
5. Commit message suggestion: `Phase 2.1: hero split, magnetic, services sticky stack, hero visual`.

### Acceptance
- `npm run build` clean (with and without `PUBLIC_INCLUDE_DRAFTS=true`).
- Resize the browser across 1024px several times: hero text does not re-animate or duplicate; underline draws once.
- Descenders in the hero H1 are not cut off during or after the animation.
- Report files changed and JS gz size.

---

## PHASE 3 — Inner pages
(Claude will write this after reviewing Phase 2 output.)
