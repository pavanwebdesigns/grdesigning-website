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

## PHASE 2.2 — Fixes from browser QA (Claude, 2 Dec 2026)

Tested in a real browser at 1024×768 and 375×812 (mobile emulation). Read `AGENTS.md`. Fix ONLY these items, do not touch anything else.

1. **Mobile menu has no visible close control (blocker).** When the menu is open, the overlay covers the header, so the logo and the toggle disappear; touch users cannot close it (Escape works only for keyboards). Fix: keep the header bar (logo + toggle) above the overlay (`z-index`), the toggle visibly reads "Close" while open, overlay content starts below the header. Hide the floating WhatsApp button while the menu is open. Keep focus trap, Escape, scroll lock and focus-return (these already work).
2. **Final CTA circle looks like a strikethrough.** The hand-drawn ellipse around "project" passes through the middle of the letters on desktop and mobile, so it reads as "~~project~~". Fix: an ellipse path that fully ENCLOSES the word (≈0.2em clearance top/bottom, ≈0.35em left/right; SVG positioned with negative inset around the word), drawn BEHIND the glyphs (word wrapper `position: relative; isolation: isolate`, SVG `z-index: -1`), stroke ≈2px, slight open gap where the stroke starts/ends so it looks hand-drawn. Check it at 375px and 1024px.
3. **Draft stats show "0+".** Unverified stats with value 0 render "0+ projects" etc. — looks broken to anyone reviewing staging. In drafts mode show "—" for any stat without a real value (keep the DRAFT badge). Never render 0 as a stat. In production unverified stats stay hidden (unchanged).
4. **Focus ring invisible on primary buttons.** Primary buttons are accent-coloured and the focus outline is also accent. Use an ink-coloured outline (`--color-ink`, 2px, offset 3px) for primary buttons; on dark sections use paper colour. Check contrast ≥ 3:1 against the surroundings.
5. **Process on mobile: missing line.** Spec says vertical list with a static line. Add a 1px vertical line (`--color-line`, accent dot per step) on the left of the steps below 1024px.
6. **Floating WhatsApp button covers content on mobile.** Make it icon-only (52×52 circle, WhatsApp glyph as inline SVG, `aria-label="Chat on WhatsApp"`), respect `env(safe-area-inset-bottom)`, and hide it while the mobile menu is open.
7. From code review: testimonial prev/next must use `behavior: 'auto'` when `prefers-reduced-motion: reduce`; counters cleanup must set each counter back to its final value (so a matchMedia revert mid-animation never leaves a half number).

### Acceptance
- At 375px: open menu → Close is visible and works by tap; WhatsApp button hidden while open.
- Final CTA: the word "project" is fully readable inside the ellipse.
- `npm run build` clean both ways; report files changed + JS gz size; commit as `Phase 2.2: browser QA fixes`.

---

## PHASE 2.5 — Signature UI & motion upgrade (Claude, 2 Dec 2026)

Goal: the Home page currently looks like a clean template. Make it feel like an award-level studio site — "Calm canvas, bold voice" (spec §0.1): calm layout, ONE bold moment per section, exaggerated hierarchy, purposeful motion. Read `AGENTS.md` and spec §0.1, §5, §7 first. Keep every existing section; upgrade them. Performance rules still apply (transform/opacity/clip-path only, JS ≤ 90 KB gz, everything visible with reduced motion / no JS).

### Step 0 — two blockers from QA (do first, ~5 min)
Phase 2.2 items 1 (mobile menu close) and 2 (CTA circle reads as strikethrough). Leave the other 2.2 items for later.

### 1. Hero — make it the "bold voice"
- H1 uses `--text-display-xl` (up to 8rem), spans up to 10 of 12 columns, `max-width: 12ch`. Sub-line + CTAs + meta move into a row underneath (sub-line left, CTAs right on desktop).
- Replace the blurry poster with **`HeroShapes.astro`** — an interim 2D version of the 3D concept (spec §7.1): three soft "clay" shapes built in SVG/CSS (a rounded square = Design, a circle = Code, a pill/arch = Brand) in paper/ink/accent tones with soft inner shadows and a subtle grain texture.
  - On load (after the title lines finish): shapes drop/scale in with a gentle elastic ease (`back.out(1.4)`, stagger 0.12).
  - Idle: very slow float (y ±8px, rotate ±3°, 6–8s, sine.inOut, yoyo) — each shape different timing.
  - Desktop + fine pointer: cursor parallax (each shape moves 6–20px opposite the cursor, `gsap.quickTo`).
  - On scroll out of the hero: shapes drift apart and fade slightly (scrub).
  - Reduced motion: static composition. This component will later be replaced by the Stage A video — keep it self-contained in the same aspect-ratio slot.
- Add a small "scroll" indicator (mono label + 1px line that loops downward) at the bottom of the hero; hide on mobile.

### 2. Scroll-velocity marquee (new, between Hero and Selected work)
- Full-bleed line of giant outline/filled text: `UI/UX DESIGN ✦ WEBSITES ✦ BRANDING ✦` (display font, `clamp(4rem, 12vw, 11rem)`), alternating filled ink and outlined (`-webkit-text-stroke: 1px`).
- Moves continuously left; speed and direction react to scroll velocity (`ScrollTrigger` `getVelocity()` → `gsap.quickTo` on timeScale, skew up to 6° while scrolling fast, settle back).
- `aria-hidden="true"` (decorative). Reduced motion: static row.

### 3. Selected work — cinematic image reveals
- Cards larger: first card full container width (16:9), the rest alternate 7/5 columns.
- Image reveal on scroll: `clip-path: inset(100% 0 0 0)` → `inset(0)` with the image inside scaling 1.25 → 1 (1.2s, `power3.out`), once.
- Inner parallax: image `yPercent` -8 → 8 scrubbed while the card crosses the viewport (image is 116% tall inside an overflow-hidden frame).
- Project title uses the line-mask reveal (same as M2); index number `(01)` in mono next to the title.
- Keep the cursor pill; make it a 96px circle with "View" text that grows from 0 on enter.

### 4. Background colour morph between sections
- Instead of hard paper→ink edges, the page background morphs: as the Services section enters (top at 60% viewport), `body` background tweens paper → ink and text colour flips; reverses when leaving (scrubbed, ≤ 0.6s feel). Same for the Final CTA. Use CSS custom properties on `<body>` driven by ScrollTrigger (`onToggle` + gsap.to, not scrub on every frame for colour). Reduced motion: instant switch.

### 5. Services — stronger hierarchy
- Each card: huge outlined number (`01`) top-right at `clamp(4rem, 9vw, 8rem)`, title at h2 size, includes in 2 columns with mono bullets.
- Increase text contrast on dark cards (body text ≥ 4.5:1 on ink).
- Hover (desktop): card lifts 4px, icon rotates 8°, "Explore →" arrow slides 6px.

### 6. Process — pinned horizontal scroll (desktop only)
- ≥ 1024px: section pins and the 5 steps move horizontally as you scroll vertically (each step a 40vw panel with a giant number, title, text; the progress line fills along). Use one ScrollTrigger with `pin: true`, `scrub: 1`, `end: () => '+=' + track.scrollWidth`. `invalidateOnRefresh: true`.
- < 1024px and reduced motion: the existing vertical list (with the static line from 2.2 item 5).

### 7. Micro-interactions (global)
- Buttons: text "roll" on hover (label duplicated, first moves up, second comes from below, 0.35s) — CSS only, inside an overflow-hidden span. Keep magnetic.
- Text links (nav, footer, "Explore"): underline draws left→right on hover, retracts right on leave (CSS `background-size` trick).
- Nav: current page indicator is a small accent dot, not an underline.

### 8. Footer — giant wordmark
- Below the footer columns: "GR Designing" at `clamp(4rem, 15vw, 16rem)`, full width, letters rise in with a stagger when the footer enters (SplitText chars, mask). Year + "Since {year}" in mono under it.

### 9. Texture
- Very subtle film-grain overlay on paper sections (tiny tiled PNG/SVG noise, 3–4% opacity, `pointer-events: none`, `position: fixed`). Not on dark sections.

### Add to spec
Append these to the motion table in `docs/PROJECT_SPEC.md` §7 as M14 (hero shapes), M15 (velocity marquee), M16 (image clip reveal + parallax), M17 (background morph), M18 (horizontal process), M19 (button text roll / link underline), M20 (footer wordmark).

### Acceptance
- `npm run build` clean both ways; JS ≤ 90 KB gz (report sizes).
- No horizontal overflow at 375 / 1024 / 1440 (the velocity marquee must be clipped by its own container).
- Reduced motion: all content visible, no movement, no pinning.
- Commit as `Phase 2.5: signature UI & motion`.

---

## PHASE 2.6 — UI polish from browser review of 2.5 (Claude, 2 Dec 2026)

Reviewed in a real browser at 1440×900 and 1024×768. Read `AGENTS.md`. Fix ONLY these items.

1. **Hero layout (blocker — first impression).** At 1024, 1280 and 1440 the H1 is pushed BELOW the fold: the shapes box sits alone in row 1 and the headline starts at ~900px. Cause: H1 wrapper is `lg:col-span-10` (cols 1–10) while `HeroShapes` is forced to `lg:col-start-8 lg:row-start-1` — they collide in columns 8–10, so the grid auto-places the H1 into a new row after the shapes' `row-span-3`.
   Fix: H1 wrapper `lg:col-start-1 lg:col-span-8 lg:row-start-1` with `position: relative; z-index: 1` (it may overlap the shapes edge slightly — intentional editorial overlap). Shapes `lg:col-start-9 lg:col-span-4 lg:row-start-1 lg:row-span-3`, vertically centred. Sub-line/CTAs row and meta: `lg:col-span-8`. H1 size on desktop: `clamp(3rem, 7vw, 7.5rem)`.
   Acceptance: at 1440×900, 1280×720 and 1024×768 the full H1 AND both CTAs are visible without scrolling.
2. **Button text roll shows both labels on every button** ("Start a project / Start a project", "See our work / See our work", "View all work / View all work"). `.btn-roll` has `overflow: hidden` but no height, so it grows to fit both lines. Fix: give `.btn-roll` an explicit one-line height equal to the label line-height (e.g. `height: 1.2em; line-height: 1.2`), track/text use the same line-height, and the hover moves the track by exactly one line (`translateY(-1.2em)` or `-50%` of a track that is exactly 2 lines). Verify in header, hero, work section and final CTA.
3. **Services: the top card dims too early.** Card 1 becomes dark/dim while it is still the card being read, because the scale/dim tween starts when the next card's top hits the viewport bottom. Start it when the next card's top reaches ~55% of the viewport (`start: 'top 55%'`, `end: 'top top+=96'`). Also raise body/includes text on dark cards to a light grey with ≥ 4.5:1 contrast on ink (e.g. `#B8B5AE`), and the "Explore →" link to accent with ≥ 4.5:1.
4. **Process horizontal scroll: empty lower half + last panel flush to the edge.** Vertically centre the track inside the pinned viewport, make step numbers bigger (`clamp(6rem, 10vw, 10rem)` outlined), panels `min(40vw, 520px)` wide, add right padding equal to one gutter after the last panel so "Launch & Grow" never touches the viewport edge, and put the progress line directly under the panels.
5. **Final CTA ellipse is off-centre** — it is shifted right and still cuts through the "c" and "t" of "project". Centre the SVG on the word box (equal negative inset left/right, e.g. `inset: -0.25em -0.4em`), `preserveAspectRatio="none"`, and draw the path so the widest point is at 50% of the viewBox. Check at 375, 1024 and 1440.
6. **Hero shapes: the light "Design" shape looks blurred / out of focus.** Make all three shapes crisp (sharp edge) — keep softness only in the shadow (`box-shadow`/`filter: drop-shadow`) and an inner highlight gradient. No `filter: blur()` on the shape itself.

### Acceptance
- Items 1–6 verified visually at 1440×900 and 1024×768 (and 375 for item 5).
- `npm run build` clean both ways; JS gz size reported. Commit as `Phase 2.6: UI polish`.

---

## PHASE 2.7 — Home leftovers (Claude, 2 Dec 2026)

Read `AGENTS.md`. Fix ONLY these items.

1. **Final CTA ellipse is clipped top and bottom — it now looks like "(project)".** The heading's line-mask reveal wrapper (`overflow: clip`) cuts off the SVG ellipse, which is taller than the line. Fix: give the CTA heading's line-mask wrappers vertical room the same way as the hero (`padding-block: 0.45em; margin-block: -0.45em`), OR exclude this heading from the line-mask reveal and use a simple rise+fade. The full ellipse must be visible at 375 / 1024 / 1440.
2. From Phase 2.2, still open: item 3 (draft stats show "—", never "0+"), item 4 (ink/paper focus ring on primary buttons), item 6 (icon-only 52px WhatsApp button — it currently covers the hero "See our work" button on mobile), item 7 (testimonial reduced-motion scroll + counter cleanup).

### Acceptance
- Verify visually; `npm run build` clean both ways; commit as `Phase 2.7: home leftovers`.

---

## PHASE 2.8 — Add "Apps, Portals & CRM" (development) to the offer (Claude, 2 Dec 2026)

Run AFTER 2.7 is committed. Read `AGENTS.md` and the updated spec §0 (D3) and §2 (Positioning & services). Content/data changes only — no new animations.

1. **Service enum**: add `apps` to the shared service enum (work + services collections, filters, tags). Tag label: "Apps & Portals".
2. **New service entry** `src/content/services/apps-portals-crm.md` (key `apps`, order 3): title "Apps, Portals & CRM", intro "Custom web apps, portals and CRMs that your team and customers actually like using." (PLACEHOLDER-marked where needed), includes = the list in spec §2 item 3, 4 FAQs (PLACEHOLDER answers): "How long does a CRM or portal take?", "Do you build mobile apps?", "Who owns the code?", "Do you provide support after launch?". Re-order: UI/UX 1, Websites 2, Apps/Portals/CRM 3, Branding 4. Rename "Websites & Development" → "Websites" with the spec §2 item 2 list.
3. **Home**:
   - Hero H1 → "We design and build digital products people actually enjoy using." (keep the underline on "enjoy"; check H1 + CTAs still fit above the fold at 1440×900 and 1024×768 — if not, reduce the desktop clamp max slightly).
   - Hero sub-line → spec §2 sub-line.
   - Services section: 4 cards; heading "Design + Build" with a mono label on each card: `DESIGN` or `BUILD`. Sticky stack still works with 4 cards.
   - Velocity marquee text → `UI/UX ✦ WEBSITES ✦ APPS ✦ PORTALS ✦ CRM ✦ BRANDING ✦`.
4. **Site meta**: `site.tagline` → "Design & development studio — Hyderabad"; default meta description and Organization JSON-LD `description` updated to the new one-liner.
5. Footer "Explore" list: add Services sub-links are NOT needed; keep as is.

### Acceptance
- `npm run build` clean both ways; `/services/apps-portals-crm/` renders.
- Visual check: hero above the fold at 1440×900 and 1024×768; 4 service cards stack correctly at ≥1024px.
- Commit as `Phase 2.8: apps, portals & CRM offer`.

---

## PHASE 2.9 — Code-built animated visuals (Claude, 2 Dec 2026)

Run AFTER 2.8 is committed. Read `AGENTS.md` and spec §7.2 carefully (decision D12: no stock/AI images). Build in this order, commit after each numbered item so nothing is lost:

1. `src/components/visuals/ServiceVisual.astro` with 4 variants (`ui-ux`, `web`, `apps`, `branding`) exactly as described in §7.2, plus `src/scripts/motion/visuals.ts` (one GSAP timeline per visual, created when it enters the viewport, paused when it leaves, `repeat: -1` with `repeatDelay ≥ 2`, total loop ≥ 6s). Show each variant inside its Home service card (right side on desktop, top on mobile, aspect 4:3, max 420px wide). Commit: `Phase 2.9a: service visuals`.
2. `src/components/visuals/ProjectCover.astro` (generative cover per spec §7.2; add optional `coverColor` to the work schema) — replace the solid colour boxes in Selected work and ProjectCard. Keep the clip-reveal + parallax from M16. Commit: `Phase 2.9b: generative project covers`.
3. `src/components/visuals/ProcessIcon.astro` (5 icons, draw on view) in the Process section panels. Commit: `Phase 2.9c: process icons`.
4. About teaser: replace the grey placeholder image with the animated timeline strip from §7.2. Commit: `Phase 2.9d: about timeline`.

### 2.9a polish (from browser review, do before item 2)
- **No empty frames between loops.** The Branding visual shows a completely blank white box for ~1–2s when it restarts. Every visual must loop from a meaningful base state (UI/UX: grey wireframe visible; Web: empty browser chrome visible; Apps: dashboard skeleton visible; Branding: construction grid visible) and return to it with a 0.4s crossfade, never a hard reset to empty.
- **UI/UX cursor must actually click.** The cursor dot currently stops mid-card away from the button. Animate it travelling to the "Continue" button, press (button scale 0.94 + small ripple), then the button turns into a done state (✓ "Saved"), hold 1.5s, loop.
- **Apps/CRM:** good — keep. Add: KPI numbers count up from 0 at the start of each loop, and the bars grow from 0 height (`scaleY` from bottom).
- **Branding:** the mark is a plain triangle in a circle — make it a simple monogram built from the construction grid (e.g. a "G" from a circle + a bar), then fill, then swatches + "Aa" specimen. Make sure swatches sit fully inside the frame.
- Commit: `Phase 2.9a polish: visual loops`.

### Rules / acceptance (check after every item)
- All visuals `aria-hidden="true"`; reduced motion shows the final frame without looping.
- Pause when off-screen (verify: only visuals in the viewport have running timelines).
- Visuals look correct on ink (Services) and paper backgrounds, at 375 / 1024 / 1440. No horizontal overflow.
- JS ≤ 90 KB gz total (report sizes after each item). `npm run build` clean both ways.

---

## PHASE 3 — Inner pages (Claude, 2 Dec 2026)

Read `AGENTS.md`, spec §0.1 (concept), §3 (sitemap), §4.2–4.6 (page specs), §7 + §7.2 (motion, code-built visuals, D12: no stock/AI images). Reuse existing components and motion modules (SectionLabel, line reveals M2, ServiceVisual, ProjectCover, ProcessIcon, LogoMarquee, CTASection, StatCounter). Same quality bar as Home: calm canvas, ONE bold moment per section, exaggerated hierarchy. Do it in 3 runs (3a, 3b, 3c); commit after each and STOP after each run so it can be reviewed in the browser.

Shared for every inner page:
- Page hero: SectionLabel (e.g. `Work`), giant H1 (`clamp(3rem, 8vw, 8rem)`, line-mask reveal), one-line intro in muted text, a 1px rule underneath. Header is the normal sticky header (not transparent).
- Final CTA block (reuse `CTASection`) at the bottom of every inner page except Start a project.
- BreadcrumbList JSON-LD on every inner page; unique title + description.

### 3a — Work index + Case study template
**/work/**
- Hero: H1 "Selected work", intro "Products, websites and brands we've designed and built."
- Filter chips: All · UI/UX · Websites · Apps & Portals · Branding — each with a count in mono (`(3)`); chips with 0 projects are hidden. Selected chip = ink fill. Filtering is client-side with GSAP Flip (M12, 0.6s); the URL updates to `?filter=apps` with `history.replaceState` and the filter is restored on load. Keyboard: chips are a `role="radiogroup"`.
- Grid: 2 columns ≥ 768px, 1 column below; first item spans both columns. Uses `ProjectCard` + `ProjectCover` with the M16 clip reveal.
- Empty state (no publishable work in production): short text "Our case studies are being prepared." + CTA. Never fake projects.

**/work/[slug]/** (case study template, spec §4.3)
- Hero: SectionLabel `Case study`, H1 = project title, meta row in mono (Client · Year · Industry), service tags, optional "Visit live site ↗". Big `ProjectCover` (16:9) under it.
- Desktop: sticky left mini table of contents (Overview, Challenge, Approach, Solution, Results) that highlights the active section while scrolling (ScrollTrigger `onToggle`), hidden on mobile.
- Sections in order: Overview (summary, 2 columns: text + facts list), Challenge, Approach, Solution (gallery from front-matter images in full-bleed and 2-col rows with M16 reveal — if the gallery is empty, render nothing; NEVER fake client UI), Results (big stat numbers, only if present), Testimonial (only if a verified one is linked), Next project (full-width card with its ProjectCover, giant title, hover reveal).
- Shared-element page transition: the project cover on the card and on the case study hero use the same `view-transition-name: project-{slug}` so the cover morphs between pages (native cross-document View Transitions, spec M10). Add `@view-transition { navigation: auto; }` globally with a 300ms fade+rise default; disable under reduced motion.
- JSON-LD: CreativeWork (name, creator = GR Designing, dateCreated = year, about = industry).
Commit: `Phase 3a: work index + case study`. STOP.

### 3b — Services index + Service page template
**Step 0b — 3a bug from browser review (do with Step 0).** On `/work/`, after choosing a filter (e.g. Branding), the remaining card's `ProjectCover` breaks: the cover becomes a flat beige box with one black quarter-circle in the top-left corner (the shapes are mis-positioned/scaled). In the "All" view the same cover renders correctly. Cause is the Flip transition affecting the cover's inner absolutely-positioned shapes. Fix: Flip only the card wrappers (`Flip.getState(cards)` + `Flip.from(state, { absolute: true, scale: false, nested: false, ... })`), never the cover internals; clear Flip inline styles on complete and call `ScrollTrigger.refresh()` (the M16 reveal/parallax triggers must recalc). Also: the first VISIBLE card after filtering must span both columns (toggle a class instead of relying on `:first-child`). Verify by switching between all chips several times at 1440 and 375.

**Step 0 — JS code-splitting (before building 3b).** Right now every page loads ONE bundle with every motion module (69 KB gz after 3a, growing ~10 KB per phase). Change `src/scripts/motion/index.ts` so each module is loaded with a dynamic `import()` ONLY when its selector exists on the page (keep `gsap.ts` + `lenis.ts` + `reveals.ts` in the base chunk; Flip, SplitText, DrawSVG imported inside the modules that need them). Report the base chunk and per-page JS (gz) for `/`, `/work/`, `/services/` after the change. Target: base ≤ 45 KB gz, any page ≤ 75 KB gz.

**/services/**
- Hero: H1 "Design + Build", intro = spec §2 one-liner.
- 4 large rows (alternating text left/right ≥ 1024px): mono label DESIGN/BUILD + index, H2 title, intro, 4 includes, "Explore →", and the matching `ServiceVisual` (large, 4:3). Rows reveal with M2 headings; visuals pause off-screen as on Home.

**/services/[slug]/** (spec §4.4)
- Hero: SectionLabel = DESIGN/BUILD, H1 = service title, intro, primary CTA "Start a project" (pre-selects this service via `?service=apps` on the form), the ServiceVisual large on the right (≥ 1024px) / below (mobile).
- "What's included": all includes in a 2–3 column grid of small cards with a mono index and one line each.
- Related work: projects whose `services` include this key (ProjectCard grid); hide the section if none.
- How we work: compact version of the 5 process steps with ProcessIcons (no pinning here).
- FAQs: native `<details>/<summary>` accordion, one open at a time, smooth height animation (CSS `interpolate-size: allow-keywords` with a JS fallback), plus/minus icon rotates. FAQPage JSON-LD from the same data.
- JSON-LD: Service (name, provider = GR Designing, areaServed = Hyderabad, India).
Commit: `Phase 3b: services`. STOP.

### 3c — About, Start a project, 404, Privacy
**/about/** (spec §4.5)
- Hero: H1 "A design & development studio in Hyderabad." + intro.
- Story: the animated timeline (reuse About teaser timeline, bigger) from {FOUNDING_YEAR} to now with 3–4 milestone labels (PLACEHOLDER text, drafts flag).
- What we believe: 4 principles as large numbered rows (e.g. "Clarity over decoration", "Design and code in one team", "Honest timelines", "Built to last") — PLACEHOLDER-marked copy.
- Team: cards for Kiran and Pavan with role lines (PLACEHOLDER), code-built monogram avatars (initials in a clay shape) until real photos arrive — leave a clear slot for one real team photo (spec D12 exception).
- Clients marquee (reuse; hidden rules unchanged) + CTA.

**/start-a-project/** (spec §4.6)
- Two columns ≥ 1024px: form left (8 cols), contact card right (4 cols, sticky): phone, WhatsApp, email, address, hours.
- Form fields exactly as spec §4.6. Service and Budget and Timeline as pill-style radio groups (real `<input type="radio">`, visually pills). `?service=` pre-selects the service.
- Validation: on submit and on blur; messages under each field linked with `aria-describedby`; focus moves to the first invalid field; required markers.
- Submit: POST JSON to `import.meta.env.PUBLIC_FORM_ENDPOINT`. If that variable is NOT set, the submit button label becomes "Send via WhatsApp" and submitting opens WhatsApp with all the form answers prefilled (and shows an "Or email us" link). Never show a fake "sent" success. Honeypot field. Loading state on the button; inline success state (with the person's name) when the endpoint returns 2xx; inline error with retry otherwise.

**/404** — H1 "Page not found", the three hero clay shapes "tipped over" (static on reduced motion, gentle wobble otherwise), links to Home / Work / Start a project.

**/privacy/** — readable long-form page (max 68ch): sections What we collect (form fields), Why, How long we keep it, Your rights, Contact. Mark the whole text `PLACEHOLDER — to be reviewed` (drafts badge). No claims we can't back up.

Commit: `Phase 3c: about, contact, 404, privacy`. STOP.

### Acceptance (every run)
- `npm run build` clean both ways; JS ≤ 90 KB gz per page (report the largest page).
- No horizontal overflow at 375 / 1024 / 1440. Keyboard reachable, visible focus. Reduced motion: everything visible, no transitions.
- No PLACEHOLDER text missing a drafts badge on the page where it appears.
- Update `docs/CHANGELOG.md`.


---

## PHASE 3.1 — Inner pages polish from browser review (Claude, 2 Dec 2026)

Read `AGENTS.md`. Fix ONLY these items, then commit as `Phase 3.1: inner pages polish`.

1. **WhatsApp fallback message encoding.** The prefilled text currently encodes spaces as `+` (URLSearchParams style), e.g. `Hi+GR+Designing`. WhatsApp can show the `+` literally. Build the URL as `https://wa.me/{number}?text=` + `encodeURIComponent(message)` (spaces → `%20`, new lines → `%0A`).
2. **Human-readable values in that message.** Currently `Service: apps`, `Budget: under-50k`. Use the visible labels: `Service: Apps, Portals & CRM`, `Budget: Under ₹50k`, `Timeline: 1–3 months`. Order: Name, Company, Email, Phone/WhatsApp, Service, Budget, Timeline, Message.
3. **Feedback after opening WhatsApp.** Nothing appears on the page after submit. Show an inline status (`role="status"`): "WhatsApp opened with your details — press Send there. Didn't open? Email us at info@grdesigning.com" (email link prefilled with the same text via `mailto:` subject + body). Keep the form values.
4. **Specific error messages** instead of "This field is required.": Name → "Please enter your name", Email → "Please enter your email" / "That email doesn't look right", Phone → "Please enter a phone or WhatsApp number" (10+ digits), Budget → "Please choose a budget range", Message → "Tell us a little about the project".
5. **"usually within one business day"** under the Start a project H1 is a promise. Mark it PLACEHOLDER (drafts badge) until Pavan/Kiran confirm it.
6. **About page:** (a) remove the empty gap with a lone DRAFT badge between the hero and "Our story"; (b) on the timeline, the first label ("Studio begins") hangs off the left edge of the panel — left-align the first label to its dot and right-align the last label ("Today").
7. **Service page hero visual is too small** (~280px wide at 1440). Make it `min(520px, 40vw)` wide on ≥ 1024px, keep 4:3.

Acceptance: verify each item visually at 1440 and 375; build clean both ways.

---

## PHASE 3.5 — Real portfolio entries (Claude, 2 Dec 2026)

Run after 3c. Read `AGENTS.md`, spec D12 + D13, and `docs/CASE_STUDIES.md` (rules are strict: honest labels, permission flag, demo data only, quality gate for live links).

1. **Schema:** add to `work`: `type` (`client | product`), `role`, `stack[]`, `status` (`live | pilot | in-development`). Show `type` + `status` as small mono tags on cards and in the case study meta row. Work index gets a second chip group: All · Client work · Our products.
2. **Screenshot script:** `scripts/screenshots.mjs` using Playwright (dev dependency): for a list of URLs in `scripts/screenshots.config.json` capture desktop 1440×900 and mobile 390×844 at 2× DPR, full-page and above-the-fold, save to `src/assets/work/{slug}/`. Waits for network idle + 1s, hides cookie banners if present. Pavan runs it locally: `node scripts/screenshots.mjs`.
3. **Entries:** create `src/content/work/` markdown for projects 1–6 in `docs/CASE_STUDIES.md` (slugs: `schooldesk-erp`, `little-daffodils`, `workutilities`, `little-intellects`, `returnsready`, `playhubplace`) with the facts from that file, text marked PLACEHOLDER where Pavan must write, `permissionConfirmed: false` for all client projects, `true` for products, `featured` + `order` as in the table. `liveUrl` only for projects whose blockers column is empty.
4. Remove the two `placeholder-project-*` entries once at least 3 real entries render.
5. Case study page: when a project has real screenshots, show them in a browser/phone frame (code-built frame, screenshot inside) with the M16 reveal; ProjectCover stays as fallback.

Acceptance: build clean both ways; in production only products (and clients with `permissionConfirmed: true`) appear; commit as `Phase 3.5: real portfolio entries`.

---

## PHASE 3.6 — Portfolio entry corrections (Claude, 2 Dec 2026)

Read `AGENTS.md` and `docs/CASE_STUDIES.md` rules. Content-only fixes, then commit as `Phase 3.6: portfolio entry corrections`.

1. **SchoolDesk ERP leaks the pilot school in production.** It is `permissionConfirmed: true` (product), but `summary` and `results` name "Little Intellects" and "~200 students" — Naveen has not approved being named, and the usage number is not confirmed. Remove the school name and the `results` entry; summary becomes generic ("…piloted with a Hyderabad preschool"). Add a front-matter comment `# TODO: add pilot school name + real numbers after Naveen's OK`.
2. **Honest roles for theme-based sites.** `little-intellects.md`: role → `Theme customisation & development`; `little-daffodils.md`: role → `Theme customisation, build system & development`. Stack fields: Little Daffodils `["HTML5 theme (Kidsa)", "Static build script", "GitHub → Hostinger auto-deploy"]`; Little Intellects `["HTML5 theme (Kiddino)", "GitHub → Hostinger auto-deploy"]`.
3. **WorkUtilities stack** (from its repo): `["Next.js", "In-browser AI background removal (onnxruntime-web)", "In-browser PDF processing (pdf-lib, pdf.js, Ghostscript WASM)", "PDF service on Railway", "PWA", "Jest"]`; add result `{ label: "Free tools", value: "131" }`. No traffic numbers.
4. **Screenshot URLs** in `scripts/screenshots.config.json`: `little-intellects` → `https://littleintellects.in`; `little-daffodils` → `https://www.littledaffodilspreschool.com` (leave a note "confirm live"). Leave `schooldesk-erp` and `returnsready` empty until a demo URL with demo data exists.

---

## PHASE 3.7 — Add NeuralNext (past client work) (Claude, 2 Dec 2026)

Read `AGENTS.md` and row #8 in `docs/CASE_STUDIES.md`. Create `src/content/work/neuralnext.md`:
- title "NeuralNext", client "NeuralNext", industry "Enterprise AI services", year PLACEHOLDER, type `client`, services `[web]`, role "Development" (PLACEHOLDER — Pavan to confirm design vs development), stack `["Next.js 13", "React", "Redux", "Contact form API route", "Self-hosted Node deploy"]`, status `live`, featured false, order 8, `permissionConfirmed: false` (until the courtesy message to the client is sent), no `liveUrl` (live site copy is not ours to vouch for).
- summary: "Marketing website for an enterprise AI-solutions company: home, seven solution pages (Document, Customer Service, Healthcare, Fintech, Legal, Compliance & Risk, Intelligent Operations), blog, team and a contact form." Challenge/approach text: PLACEHOLDER.
- Add `neuralnext` to `scripts/screenshots.config.json` with `url: ""` and note "use screenshots of the delivered build, not the current live site".
Commit as `Phase 3.7: add NeuralNext`.

---

## PHASE 4 — Staging deploy for Kiran's review (Claude, 2 Dec 2026)

Goal: a private-ish staging link (Vercel, free) that shows drafts, is never indexed by Google, and auto-deploys on every push. Read `AGENTS.md`. Cursor does steps 1–3; Pavan does 4–6 in the browser.

1. **Staging guard:** add env `PUBLIC_SITE_ENV` (`production` | `staging`, default `production`). When `staging`: every page gets `<meta name="robots" content="noindex, nofollow">`, `robots.txt` is generated as `Disallow: /`, sitemap is not linked, and a small fixed "STAGING — not the live site" pill shows bottom-left. Production output must be byte-for-byte unaffected (except nothing).
2. **README → "Deploy" section:** staging env vars = `PUBLIC_SITE_ENV=staging`, `PUBLIC_INCLUDE_DRAFTS=true`; production = neither set (or `production`). Build command `npm run build`, output `dist`, Node 22.
3. `npm run build` both ways (staging env and production env) — confirm robots/noindex differ as expected. Commit as `Phase 4: staging guard`.
4. (Pavan) Create a PRIVATE GitHub repo `pavanwebdesigns/grdesigning-website` and push: `git remote add origin https://github.com/pavanwebdesigns/grdesigning-website.git && git push -u origin main`.
5. (Pavan) vercel.com → Add New Project → import that repo → Framework: Astro (auto) → Environment Variables: `PUBLIC_SITE_ENV=staging`, `PUBLIC_INCLUDE_DRAFTS=true` → Deploy. Project name e.g. `grdesigning-staging`.
6. (Pavan) Share the `*.vercel.app` link with Kiran + the questions in `docs/CONTENT_FROM_KIRAN.md`.

---

## PHASE 4b — Staging on Hostinger instead of Vercel (Claude, 2 Dec 2026)

Decision (Pavan): use Hostinger (already paid, same setup as Little Daffodils). Hostinger's Git deploy only copies files — it does not run `npm run build` — so GitHub Actions builds the site and pushes the built `dist/` to a separate branch; Hostinger auto-deploys that branch. No FTP passwords stored anywhere. Read `AGENTS.md`.

Cursor:
1. `.github/workflows/deploy-staging.yml`: on push to `main` (and manual `workflow_dispatch`): checkout → setup Node 22 with npm cache → `npm ci` → `npm run build` with env `PUBLIC_SITE_ENV=staging`, `PUBLIC_INCLUDE_DRAFTS=true` → publish the contents of `dist/` to branch `deploy-staging` (force-push, orphan history, e.g. `peaceiris/actions-gh-pages@v4` with `publish_branch: deploy-staging`, `publish_dir: ./dist`, `force_orphan: true`, using the default `GITHUB_TOKEN` with `permissions: contents: write`).
2. `public/.htaccess` (Apache, Hostinger): `ErrorDocument 404 /404.html`; `DirectoryIndex index.html`; force HTTPS; redirect URLs without a trailing slash to the slash version (site uses `trailingSlash: 'always'`); long cache headers for `/_astro/*` (immutable, 1 year), short for HTML. No rule may break `/404.html` or the staging `robots.txt`.
3. README Deploy section: replace the Vercel steps with the Hostinger steps below.
4. Build both ways; commit as `Phase 4b: Hostinger staging deploy` and push.

Pavan (Hostinger, ~15 min):
5. hPanel → Domains → create subdomain e.g. `gr.iampavan.com` (any staging name).
6. hPanel → Advanced → Git → repository `git@github.com:pavanwebdesigns/grdesigning-website.git`, **branch `deploy-staging`**, directory = the subdomain's folder. Copy Hostinger's SSH key → GitHub repo → Settings → Deploy keys → add (read-only). Enable Auto Deployment (copy the webhook URL → GitHub repo → Settings → Webhooks → add).
7. Wait for the first Actions run (GitHub → Actions tab, green tick), then Deploy in Hostinger once. Open the subdomain → STAGING pill must be visible.

---

## PHASE 4c — Fix staging CI (npm ci fails on Node 22) (Claude, 2 Dec 2026)

Diagnosis: the Actions run fails at the **Install** step (`npm ci`) after ~11s. `package-lock.json` was generated locally with Node 24 / npm 11; CI uses Node 22 / npm 10, which does not accept this lockfile — it lacks entries for the optional peer deps `@emnapi/core` and `@emnapi/runtime` (needed by `@napi-rs/wasm-runtime`, via `@astrojs/compiler-binding-wasm32-wasi` and `@bruits/satteri-wasm32-wasi`). Reproduced with npm 10.9.

Fix (do all):
1. Align versions on Node 24 LTS everywhere: `.nvmrc` → `24`; workflow `node-version: '24'`; README updated. Keep `engines.node` as `>=22.12.0`.
2. Update actions to Node-24-native majors to remove the deprecation warning: `actions/checkout@v5`, `actions/setup-node@v5` (keep `peaceiris/actions-gh-pages@v4`).
3. Regenerate the lockfile cleanly with npm 11: `rm -rf node_modules package-lock.json && npm install`, then `npm ci` must pass locally, then `npm run build` both ways.
4. Commit as `Phase 4c: fix staging CI (Node 24)` and push. Report the Actions result.

---

## PHASE 4d — URGENT: no motion at all on phones (Claude, 2 Dec 2026)

Found on staging (gr.iampavan.com) at 375×812 mobile emulation: on phones NOTHING in `initMotion()` runs — no hero split, no reveals, no lazy chunks are even requested (only the base chunk loads). Every `[data-reveal]` element and the hero H1 stay invisible until the 1.5s CSS fallback, so the hero headline is blank for 1.5s on mobile (bad LCP + first impression). Desktop works.

Root cause: `gsap.matchMedia().add({ isDesktop, isFinePointer, reduceMotion }, cb)` only calls `cb` when AT LEAST ONE condition matches. On a phone (width < 1024, coarse pointer, no reduced motion) all three are false, so the callback never runs.

Fix:
1. Add an always-matching condition to the conditions object, e.g. `isMobile: '(max-width: 1023px)'` (keep `isDesktop`), and add `isMobile` to `MotionConditions`. Do not change any module logic that already branches on `isDesktop` / `reduceMotion` / `isFinePointer`.
2. Verify in a 375px viewport with touch emulation (Chrome DevTools device mode): hero lines animate within ~100ms of load, reveals run, lazy chunks (`hero`, `hero-shapes`, `visuals`, …) are requested, `.is-visible` is set on the hero H1.
3. Also on `/work/`: the two chip rows both start with "All" — merge into ONE row: `All · Client work · Our products | UI/UX · Websites · Apps & Portals · Branding` with a thin divider, single "All".
4. Commit as `Phase 4d: fix mobile motion init` and push (staging redeploys automatically).

---

## PHASE 5 — Make clients say yes (conversion & trust) (Claude, 2 Dec 2026)

Goal: a visitor understands what we do, trusts us, and contacts us within one visit. Read `AGENTS.md`. Do 5a, commit, stop; then 5b, commit, stop.

### 8c.1 — footer polish (do FIRST in the 5a run, commit `Phase 8c.1: footer polish`)
1. **Outlined "Designing" shows internal contour lines** (e.g. the "e" crossbar and "g" overlaps draw extra strokes inside the letters) — variable-font overlapping contours + transparent fill. Fill the outlined word with the footer background colour (`-webkit-text-fill-color: var(--color-ink)`) and add `paint-order: stroke fill` so overlaps are covered; check Chrome + Safari.
2. **STAGING pill collides with the footer legal row** at the bottom-left on desktop. Staging only: when the footer is in view, move the pill to bottom-right above the WhatsApp button (or top-right of the viewport). Production unaffected.

### 5a — Measure + speed (no visual change)
1. **Lighthouse audit** (mobile, simulated throttling) of `/`, `/work/`, `/services/apps-portals-crm/`, `/start-a-project/` on the production build (`npm run build && npm run preview`). Report Performance / Accessibility / Best Practices / SEO + LCP, CLS, TBT. Fix anything below: Perf 90, A11y 95, BP 95, SEO 95 (SEO is expected lower on staging due to noindex — test production build). Likely items: preload hero font weight only, `fetchpriority` on LCP, defer non-critical motion chunks until `requestIdleCallback`, don't load `cursor`/`magnetic` chunks on touch devices.
2. **Analytics (GA4)**: env `PUBLIC_GA4_ID` (empty = no script). Load with `@next`-free plain gtag, after `load`/idle. Events: `generate_lead` (form submit → WhatsApp or endpoint), `click_whatsapp`, `click_phone`, `click_email`, `view_case_study` (slug), `select_service` (on form). Disabled entirely when `PUBLIC_SITE_ENV=staging`.
3. Commit `Phase 5a: performance + analytics`. STOP and report scores.

### 5b — Education industry page (our strongest proof today)
We already have 4 education projects: SchoolDesk ERP, Little Daffodils, Little Intellects (+ the school-ERP demo). Build `/industries/education/`:
- Hero: H1 "Websites and school ERP for preschools and schools in Hyderabad", sub-line, CTA "Book a free 20-minute demo" (→ Start a project with `?service=apps&industry=education`).
- "What schools get": 2 columns — **School website** (branch pages, admissions enquiry, blog, gallery link, maintenance) and **SchoolDesk ERP** (admissions & enquiries, fees, attendance, parents, analytics).
- Proof: the education case studies (cards) + a "Schools we've worked with" row (only permission-confirmed names; drafts flag otherwise).
- A code-built animated visual of the SchoolDesk dashboard (reuse ServiceVisual `apps` pattern: fee collection bar, attendance %, new admission enquiry toast) — demo data only.
- FAQs (PLACEHOLDER answers): data privacy for student data, who owns data, setup time, training for staff, cost model (one-time vs monthly).
- Link it from: Services → Apps page, Work education case studies, Footer ("Industries: Education").
- JSON-LD: Service with `audience` = EducationalOrganization.
Commit `Phase 5b: education industry page`. STOP.

---

## PHASE 3.8 — Apply case study copy (Claude, 2 Dec 2026)

Read `AGENTS.md` and `docs/CASE_STUDY_COPY.md`. For each project 1–6, put Summary/Challenge/Approach/Outcome/Facts into the matching `src/content/work/*.md` (replace PLACEHOLDER text). Keep every `[CONFIRM …]` note as a visible DRAFT marker on staging (render `[CONFIRM …]` inside a small DraftBadge-styled span; strip nothing). Do not change `permissionConfirmed`. Add a "What you always get" block to About using the list in that file, marked DRAFT. Commit as `Phase 3.8: case study copy v1`.

---

## PHASE 3.9 — Screenshot assets: optimise + clean (Claude, 2 Dec 2026) — run BEFORE Phase 6

The screenshot run produced 2880px PNGs of 0.1–11 MB each (~50 MB total). Do not commit raw PNGs. Read `AGENTS.md`.
1. Update `scripts/screenshots.mjs` to save **WebP** (sharp, quality 82, effort 5) instead of PNG; full-page shots capped at 6000px height (crop below).
2. Convert the existing PNGs in `src/assets/work/{workutilities,little-intellects,playhubplace}/` to WebP with the same settings, delete the PNGs, update each `manifest.json`.
3. **Delete `src/assets/work/little-daffodils/` entirely.** Review found the live domain still shows the OLD site (not our redesign), captured mid-slider-crossfade (two photos overlapping). Set its config URL to the redesign staging (`https://school.iampavan.com`, note "confirm this is the new design") so Pavan can re-capture later.
4. Commit everything (docs + assets) as `Phase 3.9: screenshot assets (webp)` and push. Report total size of `src/assets/work/`.

---

## PHASE 6 — Header v2 + Hero v2 "The Build" (Claude, 2 Dec 2026)

Spec D14. Reference shared by Pavan: a centred SaaS hero (badge pill → big headline → sub-line → 2 CTAs → large product frame below). Copy the STRUCTURE only. Keep our tokens (paper/ink/one accent, Bricolage/Manrope/JetBrains Mono, clay shapes). No purple gradients, no stock avatars, no fake product data. Read `AGENTS.md`, spec §0.1, §7, §7.2 first. Three runs; commit + push + STOP after each.

### 6a — Header v2 (floating pill nav)
- Layout: logo left · links centre (Work, Services ▾, Industries ▾, About) · right: WhatsApp icon button + "Start a project" primary.
- Logo: code-built "GR" monogram (reuse the branding-visual G construction) + wordmark "GR Designing". Monogram rotates 90° on hover.
- On load: full-width transparent bar. After 80px scroll: it morphs into a floating pill — `max-width: 1100px`, centred, `top: 12px`, radius pill, paper at 80% + `backdrop-filter: blur(14px)` (the ONLY glass on the site), 1px line border, soft shadow. Morph = GSAP tween of width/padding/radius 0.4s (no layout jump: header height stays reserved). Hide-on-scroll-down / show-on-up stays.
- Services ▾ mega-menu (desktop): 4 columns, one per service — mono DESIGN/BUILD label, title, one line, tiny ServiceVisual thumbnail (static final frame, no loop) — plus a bottom row "Not sure? Start a project →". Opens on hover (150ms intent delay) and on click/Enter; Esc closes; focus trapped while open; `aria-expanded`.
- Industries ▾: one item for now — "Education — websites + school ERP" → `/industries/education/` (page comes in Phase 5b; until then the item shows "Coming soon" and is not a link).
- Active page: small accent dot under the link. Links: underline-draw hover (M19).
- Mobile: same pill look; menu opens a full-screen sheet with big links, services as an accordion, CTA + WhatsApp at the bottom; staggered link reveal 40ms.
- Remove the STAGING pill overlap: move it to the TOP-left inside the header area on mobile (small, 10px mono), keep bottom-left on desktop.

### 6b — Hero v2 layout (static first, no build animation yet)
Order (centred, `max-width: 980px` text column):
1. **Badge pill**: `New` (accent fill) + "School ERP for preschools — see how it works →" linking to `/work/schooldesk-erp/`. Subtle shine sweep every 6s.
2. **H1** (display font, centred, `clamp(2.75rem, 7vw, 6.5rem)`, 2–3 lines): "We **design** and **build** digital products people actually enjoy using." — "design" set in outline style (`-webkit-text-stroke: 1.5px ink`, transparent fill), "build" in accent fill; keep the hand-drawn underline on "enjoy". Line-mask reveal (M1).
3. Sub-line (muted, max 60ch, centred).
4. CTAs centred: "Start a project" (primary, magnetic) + "See our work" (secondary).
5. Mono meta row centred: `Hyderabad · Design + Build · Websites, apps, portals, CRMs`.
6. **The Build frame** (below the CTAs): a large browser window, `width: min(1160px, 94vw)`, aspect 16:10 desktop / 4:5 mobile, radius lg, 1px line border, big soft shadow. Chrome: 3 dots, URL bar (mono text), tabs. For 6b render ONLY its final "Launch" state statically (see 6c) so layout, LCP and CLS can be reviewed.
7. Background: a faint blueprint grid (1px lines every 48px, 6% ink, radial mask fading out) behind the hero + one large soft accent glow (radial gradient, 10% accent) behind the frame. The three clay shapes from the old hero now sit partly outside the frame corners (top-left, right, bottom-left), overlapping its edge, with cursor parallax (desktop) and slow float.
8. Scroll: on desktop the frame starts tilted `rotateX(18deg) scale(0.92)` with perspective 1200px and flattens to 0 / 1 as it scrolls into full view (scrub). Mobile/reduced motion: flat.
- The H1 stays the LCP element (frame must not be LCP). No CLS: reserve the frame's aspect-ratio box.
- Delete the old HeroShapes box (shapes now live around the frame).

### 6b polish (from browser review of `d529fdd`) — do FIRST in the 6c run, separate commit `Phase 6b polish`
1. **Outlined "design" looks struck through.** The outline word has a transparent fill, so the blueprint grid line shows through the letters and reads like a strikethrough. Fill the outlined word with the page colour (`-webkit-text-fill-color: var(--color-paper)`), keep the ink stroke.
2. **Clay shapes cover the frame content.** Desktop: the top-left shape hides the URL bar (`lumencafe.in`), the black shape covers the right column. Shapes may overlap the frame EDGE by at most ~25% of their own size and must never cover the URL bar, headline or toast. Mobile (< 768px): show only ONE small shape (bottom-left, 64px), hide the others.
3. **Mobile frame is cluttered.** At 375px the "New order enquiry" toast sits on top of the café headline. On mobile, toast goes to the bottom of the frame, and the frame content is simplified (headline + button + 2 cards).
4. **Mobile hero top gap.** ~150px of empty space above the badge at 375px. Reduce the hero top padding on mobile to header height + 24px.
5. **STAGING pill overlaps the logo on mobile** (top-left). Move it to bottom-left, 10px mono, above the safe area, not overlapping the WhatsApp button (which is bottom-right).

### 6c — "The Build" animation (inside the frame)
A GSAP timeline (`src/scripts/motion/hero-build.ts`, lazy-loaded, starts 300ms after the H1 reveal finishes, pauses off-screen). All content is code-built, fictional brand "Lumen Café" (NOT a real client), demo copy only. A stage indicator sits under the frame: 4 mono chips `01 Wireframe · 02 Design · 03 Build · 04 Launch` with a progress bar that fills per stage; the active chip turns ink. Total ~12s, then hold 3s, crossfade (0.6s) back to stage 1 and loop (max 3 loops, then stay on Launch with a small "↻ Replay" button).

- **01 Wireframe (0–2.5s):** a design cursor (arrow + "Kiran" name tag in accent) drags grey blocks into place one by one: nav bar, hero block, image placeholder (X box), three cards, footer. Dashed layout guides flash as blocks snap.
- **02 Design (2.5–5.5s):** blocks gain real styling: paper background, a café hero headline types in ("Slow coffee, fast mornings."), the image placeholder becomes a code-built illustration (clay cup + steam lines drawing), cards get colour, a colour-swatch popover appears from the cursor and the accent is picked (swatch → page colour updates).
- **03 Build (5.5–9s):** the frame splits: a code panel (dark, 38% width) slides in from the right; JetBrains Mono lines type quickly (`<Hero title=… />`, `<MenuCard … />`, `npm run build ✓`), and each line that "renders" makes the matching block on the left pulse once. A second cursor tag "Pavan" (ink) is in the code panel. Then the code panel slides away.
- **04 Launch (9–12s):** URL bar types `lumencafe.in`, a lock icon appears, a green "Live" pill pops, a performance ring counts 0 → 98, and a toast slides in: "New order enquiry · just now". Confetti-free, calm.
- Mobile (< 768px): same 4 stages, simpler: no split code panel (code appears as a bottom sheet over the page), fewer blocks, 8s total.
- Reduced motion: static Launch state + chips all complete, no loop.
- Performance: transforms/opacity/clip-path only; ≤ 12 KB gz for `hero-build` chunk; no layout thrash (absolute-positioned layers inside the frame); pause via IntersectionObserver.
- Accessibility: the frame is `aria-hidden="true"`; a visually-hidden sentence describes it ("Animation showing a website being designed, built and launched").

Acceptance (each run): build clean both ways; H1 + CTAs above the fold at 1440×900 and 1024×768 (frame may start below); no overflow at 375; Lighthouse mobile Perf ≥ 90 on `/`; commit + push.

---

## PHASE 4e — Staging CI broke again (lockfile drift) (Claude, 2 Dec 2026)

Found: the last two Actions runs (Phase 3.9 `07ff614`, Phase 6a `9c347b6`) FAILED at **Install** (`npm ci`), so gr.iampavan.com is still serving the Phase 3.8 build — 3.9 and 6a are NOT live on staging. Cause: adding `sharp` in 3.9 rewrote `package-lock.json` and dropped the `node_modules/@emnapi/core` and `node_modules/@emnapi/runtime` entries again (same problem as Phase 4c).

Fix (do all, then commit + push):
1. Regenerate the lockfile cleanly: `rm -rf node_modules package-lock.json && npm install`. Confirm `package-lock.json` contains `"node_modules/@emnapi/core"` and `"node_modules/@emnapi/runtime"`. Then `rm -rf node_modules && npm ci` must pass, then `npm run build` both ways.
2. Workflow safety net: change the Install step to `npm ci || (echo "::warning::npm ci failed (lockfile drift) — falling back to npm install" && npm install --no-audit --no-fund)` so staging never silently stops updating; the warning shows in the Actions summary.
3. Add to `AGENTS.md` → Safety rules: "After ANY dependency change: `rm -rf node_modules && npm ci` must pass locally before committing. If it fails, regenerate the lockfile (`rm -rf node_modules package-lock.json && npm install`)."
4. Commit as `Phase 4e: fix lockfile drift + CI fallback`, push, and report the Actions result (must be green; `deploy-staging` must show the new build).

---

## PHASE 7 — Project Showcase (Claude, 2 Dec 2026)

Spec D15 + §7.3. Card content: `docs/SHOWCASE_CARDS.md` (use it word for word; every card must stay true). Read `AGENTS.md` first. Run 4e BEFORE this if not done. Two runs; commit + push + check Actions green + STOP after each.

### 7a — Component + 2 projects
1. `src/components/showcase/ProjectShowcase.astro` with sub-parts `DeviceFrame` (browser | laptop | phone, code-built chrome; browser shows the project URL in mono), `FeatureCard` (icon + title + body + optional mini-visual: stat | bars | toggle | chips | progress | code | toast), `Hotspot` (accent dot + pulse) and an SVG connector layer (curved path from card edge to hotspot).
2. `showcase` schema on `work` (spec §7.3). Fill it for **workutilities** and **little-intellects** from `docs/SHOWCASE_CARDS.md`, using their `desktop-1440-fold.webp`.
3. Motion module `src/scripts/motion/showcase.ts` (lazy): exactly the sequence in §7.3 (frame rise + clip → connectors draw → cards pop staggered → idle float; desktop parallax + hover-highlight card↔hotspot; pause off-screen). Mobile < 768px: cards become a scroll-snap row under the frame, no connectors. Reduced motion: static.
4. Use it in the case study hero for those 2 projects (replacing the big ProjectCover). Keep ProjectCover as the fallback when `showcase` is missing.
5. Performance: screenshot via `<Picture>` (avif/webp, `sizes`), lazy below the fold; showcase chunk ≤ 8 KB gz; no CLS (frame aspect reserved).
Commit `Phase 7a: project showcase component`, push, STOP.

### 7a polish (from browser review of `32894e0` at 1440×900) — do BEFORE 7b, commit as `Phase 7a polish: showcase layout`
1. **Frame too small, cards too far away.** The browser frame is ~45% of the container and the cards float in the gutters with big gaps, so it reads as scattered. Make the frame `min(820px, 62%)` of the container, centred; cards ~280px wide (stat card can be 240px) and positioned so they OVERLAP the frame edge by ~15–25% of their width (like the reference: cards sit on the frame corners/sides). Keep at most 2 cards per side.
2. **Connectors must be curved and short.** They are straight lines across the screenshot. Draw a cubic Bézier from the nearest card edge to the hotspot (control points pulled outward), 1.5px accent at 70% opacity, round caps, a tiny dot at the card end.
3. **Stray long line bug.** During the reveal a connector is drawn from a card to a point far outside the frame (a long diagonal across the page). Compute connector geometry only AFTER the frame and cards have finished their entrance (and on resize via ResizeObserver), from `getBoundingClientRect()` relative to the showcase container; hide connectors until then.
4. **Hotspot accuracy (WorkUtilities).** "Runs in your browser" must point at the "Most tools run privately in your browser" pill (≈ 45%, 37%), "India + US ready" at the Popular chips row (≈ 55%, 50%). Re-check each hotspot visually on the real screenshot.
5. Mobile (already good): keep the swipe row; add a "1/5" style mono counter under it.

### 7b — Rest + placements
1. Fill `showcase` for playhubplace, little-daffodils (only if its screenshot exists; else skip) and schooldesk-erp (laptop frame with a code-built dashboard inside, "Demo data" label, no screenshot).
2. Home Selected work: each featured project renders the full showcase (alternating left/right text on desktop).
3. Work index cards: frame + max 2 cards (no connectors, no hotspots), hover lifts the cards.
Commit `Phase 7b: showcase everywhere`, push, STOP.

---

## PHASE 7c — Showcase fixes from browser review of `8d14671` (Claude, 2 Dec 2026)

Read `AGENTS.md`. Fix only these, then commit + push + confirm Actions green + STOP.

1. **Little Daffodils shows a wrong "LIVE" tag on Home.** The redesign is NOT live (the real domain still shows the old site; the redesign is only on school.iampavan.com). Do the pending step now: run `node scripts/screenshots.mjs --only little-daffodils` (hide any "PREVIEW" badge before capture), set `status: in-development`, outcome "Redesign complete; launch on littledaffodilspreschool.com pending the school's go-ahead.", and fill its `showcase` from `docs/SHOWCASE_CARDS.md`. If the screenshot fails, set `featured: false` instead.
2. **Wrong initials on generative covers.** Little Daffodils Preschool shows "LP". Add optional front-matter `initials`; default = first letters of the first two words of the title ("LD").
3. **SchoolDesk dashboard looks empty.** The laptop frame shows mostly blank white tiles. Make the demo dashboard feel real (still code-built, all labelled demo): each KPI tile gets a mini visual (enquiries → sparkline, fees due → small bar, attendance → ring 94%, notices → dots); add a "Recent enquiries" list (3 rows: child first name + class + status chip, e.g. "Aarav · Nursery · Call back") and a "Today" attendance strip. Show a clear "Demo data" mono label in the frame's top-right. Keep it calm: one accent, ink/grey.
4. **Home is getting long.** Show a full showcase for at most **3** featured projects on Home (SchoolDesk ERP, WorkUtilities, Little Intellects, in that order); everything else lives on /work/. Keep the "View all work" link prominent after them.
5. Verify at 1440×900 and 375×812; report the Home page total height in px before and after.

---

## PHASE 7d — Small showcase polish (Claude, 2 Dec 2026)

Read `AGENTS.md`. Only these; commit + push + confirm Actions green + STOP.
1. **SchoolDesk "Recent enquiries" list** stretches 3 rows across a tall box with big empty gaps. Make rows compact (fixed row height ~36px, 1px dividers, aligned at the top) and add a 4th row; show "View all →" at the bottom in mono.
2. **SchoolDesk "Today" panel** is empty except weekday labels. Fill it with a 5-bar attendance chart (Mon–Fri, demo values, accent on today) and a one-line caption "Attendance this week (demo)".
3. **Little Daffodils frame URL** shows `school.iampavan.com` (our staging domain) — looks unprofessional in a portfolio. For projects with `status: in-development`, the browser bar shows `Preview` (mono, muted) instead of a URL. Live projects keep their real domain.
4. **Little Daffodils "One template, five sites" code card** cuts its text off. Wrap/shorten so the full line `branches/moosapet.json → /moosapet/` is visible at 1440 and on the mobile swipe card.

---

## PHASE 4f — Make Hostinger auto-deploy reliable (Claude, 2 Dec 2026)

Problem: Actions publishes to `deploy-staging` correctly, but Hostinger often does not pull it (7c and 7d both stayed on the old build until a manual Deploy). Fix both possible causes. Read `AGENTS.md`.
1. In `.github/workflows/deploy-staging.yml` set `force_orphan: false` (normal commits on `deploy-staging`, so Hostinger's pull is always a fast-forward).
2. Add a final step that calls Hostinger's deploy webhook directly, only if the secret exists:
   `if: ${{ secrets.HOSTINGER_WEBHOOK_URL != '' }}` is not allowed for secrets — instead pass it via `env: HOOK: ${{ secrets.HOSTINGER_WEBHOOK_URL }}` and run: `if [ -n "$HOOK" ]; then curl -fsS -X POST "$HOOK" && echo "Hostinger deploy triggered"; else echo "::warning::HOSTINGER_WEBHOOK_URL secret not set"; fi`. Add a 10s `sleep` before the curl so GitHub has the new branch tip.
3. README: document the secret.
4. Commit `Phase 4f: reliable Hostinger deploy`, push.

Pavan (1 min): GitHub repo → Settings → Secrets and variables → Actions → New repository secret → Name `HOSTINGER_WEBHOOK_URL`, value = the webhook URL from hPanel → Git → Auto Deployment. Then re-run the latest Actions job and check the site updates without a manual Deploy.

---

## PHASE 8 — Nav, Contact, Blog, Footer (Claude, 2 Dec 2026)

Read `AGENTS.md`. Font stays Bricolage Grotesque (8.0 skipped). Run order: Phase 6b → 6c → 8a → 8b → 8c. Three runs; commit + push + wait for Actions green + STOP after each.

### 8.0 — Heading font swap — SKIPPED (2 Dec 2026: Pavan decided to keep Bricolage Grotesque; revisit after Kiran's feedback)
- A: Instrument Serif (400 + italic) via `@fontsource/instrument-serif`; italic used for 1–2 emphasis words per heading (hero: "design", "enjoy").
- B: Fraunces variable (`@fontsource-variable/fraunces`, opsz axis 144 for display, 500 weight).
- C: Archivo variable with width axis (`@fontsource-variable/archivo`, wdth 125, 500), uppercase display only for H1/H2, normal case for H3.
Change ONLY the `--font-display` token + `fonts.css` (Latin subset, preload the display file); keep Manrope body + JetBrains Mono labels. Re-tune `--tracking-display` and `--leading-display` for the new face; re-check hero fits above the fold at 1440×900 / 1024×768 and line masks don't clip. Remove Bricolage. Commit `Phase 8.0: heading font`.

### 8a — Navigation
- Desktop links: Home · Work · Services ▾ · Industries ▾ · About · Blog · Contact (show "Blog" only when ≥ 4 non-draft posts exist — build a `hasBlog` check; until then it is hidden in nav and footer) — plus the WhatsApp icon + "Start a project". Keep the pill style. If it gets crowded at 1024–1280px, collapse to: Home · Work · Services ▾ · About · More ▾ (Industries, Blog, Contact).
- Icons: NOT on desktop top-level links (keeps it clean). DO add Tabler-style line icons (inline SVG, 18px, `aria-hidden`) to: every item in the Services/Industries mega-menu, and every link in the mobile menu sheet (home, briefcase, layout-grid, building, users, notebook, mail).
- Active state stays the accent dot.

### 8a.1 — fixes from browser review of `79cdf2f` (do FIRST in the 8b run, commit `Phase 8a.1: hero priority + mega thumbs`)
1. **Mobile hero headline starts ~2s late (LCP regression).** At 375×812 the H1 lines were still mid-reveal 2s after load and only settled at ~4s; the headline is invisible until then. Cause: the hero module + SplitText are lazy chunks that load in parallel with ~18 other motion chunks (and the Build animation). Fix: import `hero.ts` + SplitText statically in the base motion entry and run it immediately on DOMContentLoaded; start ALL other lazy modules only after the hero reveal has started (or on `requestIdleCallback`, whichever first). Target: on mobile, hero lines start moving ≤ 300ms after DOMContentLoaded. Report base chunk gz size after the change.
2. **Mega-menu "Apps, Portals & CRM" thumbnail shows "0 0 0".** The static thumbnail renders the KPI counters at their start value. Static thumbnails must render the FINAL state (128 · 24 · 9), never animate.

### 8b — Contact page + Blog
**/contact/** (general contact, different from the project brief):
- H1 "Let's talk", two big cards side by side: "Start a project →" (to `/start-a-project/`) and "General enquiry" (short form: name, email/phone, message → same WhatsApp/endpoint logic as the project form).
- Contact block: phone, WhatsApp, email, office address with a "Open in Google Maps" link (no iframe), office hours (PLACEHOLDER + drafts badge), response-time line (PLACEHOLDER).
- LocalBusiness JSON-LD with address + geo (PLACEHOLDER geo until confirmed).
**/blog/** (SEO):
- Content collection `blog` (MDX): title, description, date, updated?, tags[], cover (optional code-built cover via ProjectCover-style generator), author (Kiran | Pavan), draft (bool; drafts never in production).
- `/blog/` index: featured latest post + grid, tag filter chips, reading time.
- `/blog/[slug]/`: max 68ch article, table of contents (sticky on desktop), code blocks, callouts, "Related posts", CTA block at the end, Article JSON-LD, OG image, RSS feed `/rss.xml`, sitemap entries.
- Seed with 4 DRAFT posts (titles only + outline, body PLACEHOLDER) from `docs/BLOG_PLAN.md`.

### 8c — Footer redesign
The current giant "GR Designing" wordmark looks plain. New footer (on ink background):
- Top: big CTA line "Have a project in mind?" + Start a project button + WhatsApp.
- Middle: 4 columns — Studio (About, Work, Blog, Contact), Services (4 with icons), Industries (Education), Contact (phone, email, address).
- Bottom: the wordmark as a **split treatment** — "GR" filled in accent + "Designing" outlined (1px stroke, paper colour), full width, cropped by the bottom edge of the page (only the top ~70% visible), letters rise in on enter (existing M20). Under it a mono row: © year · Since {FOUNDING_YEAR} · Hyderabad · Privacy.
- Mobile: columns stack, wordmark scales to fit width.

---

## PHASE 6d — Build animation polish (Claude, 2 Dec 2026)

Reviewed `388abb9` live at 1440×900 and 375×812. The 4 stages work (Kiran cursor wireframe → café design → Pavan code panel → lumencafe.in LIVE + 98 + toast). Fix only these; commit `Phase 6d: build animation polish`, push, STOP.

1. **Composition is empty.** In Design/Launch the café page is a headline + button top-left and a huge empty white area; the cup illustration is tiny at the bottom-left and half hidden. Make the café page look like a real hero: left column = headline, one-line sub ("Neighbourhood roastery — pour-overs, pastry, a quiet corner."), button, then a LARGE code-built cup illustration (≈ 45% of the left column height) with drawn steam; right column cards slightly narrower (≈ 34%).
2. **Clay shapes still cover content.** Top-left shape hides the café logo ("…men Café") and the start of the URL bar; the orange pill bottom-left hides the perf ring "98"; the black circle overlaps the card edges. Rule: shapes sit OUTSIDE the frame rectangle except for ≤ 20% of their own size, and never over the URL bar, logo, perf ring or toast. Mobile: only one 56px shape, bottom-right outside the frame.
3. **Stage chips cut off at 1440×900.** The frame is taller than the viewport, so the chips are below the fold when the frame is in view. Cap the frame: `aspect-ratio: 16/9` on desktop and `max-height: calc(100vh - 220px)` (content scales inside), so frame + chips fit in one screen.
4. **Mobile pacing.** At 375px the Wireframe stage still shows after ~8s. Use the 8s mobile timeline from the spec (Wireframe ≤ 1.5s).

## PHASE 8d — Work archive tier + batch-2 projects (Claude, 2 Dec 2026)

Read `docs/CASE_STUDIES.md` → "Batch 2". Commit as `Phase 8d: work archive + batch 2`.

1. **Schema** (`src/content.config.ts`, work):
   - Add `tier: z.enum(['featured','archive']).default('featured')`.
   - Add `'concept'` to the `status` enum. Pill text: "Client demo" (`concept`), browser bar shows "Demo".
   - Add `build: z.enum(['custom','theme']).default('custom')`. When `theme`, the card/case study must say "Theme customisation + development" — never "custom design".
   - For `tier: 'archive'`: `challenge`, `approach` become optional (use `.optional()` + a refine that requires them only when tier is featured). Archive entries get NO `[slug]` page (filter them out of `getStaticPaths`).
2. **Entries** — create `src/content/work/` files for #9–#17 (Batch 2 table + #16 Rapsh, #17 Atla from the update notes), all with `permissionConfirmed: false`. Use only facts in the table; any unknown (year, live URL, role) → leave a `[CONFIRM …]` note in the summary, never invent. #14 Saanvi: no `liveUrl`. #9 O'Luna: `tier: featured`, `status: concept`, `type: client`, services `apps, ui-ux`, showcase frame `laptop` with cards: "Waiter → Kitchen live sync", "Floor view with table status", "Kitchen Display queue", "Multi-branch financials". Others: `tier: archive`.
3. **Screenshots** — extend `scripts/screenshots.mjs` with a `--local <folder> <file>` mode that opens the site from `/Volumes/Work/...` via `file://` (network ON so CDN CSS loads), hides preloaders, waits 2.5 s, saves desktop 1440×900 + mobile 390×844 WebP. For O'Luna: log in through the UI (pick first staff, PIN 0000, Start Shift) and capture Waiter Floor View, Waiter Menu & Order, KDS Queue, Admin Financial Report. Never capture real personal data.
4. **/work/ page** — below the featured grid add "More client work": compact cards (3-col desktop, 1-col mobile) — screenshot thumb, name, industry, one line, pills (type · status · "Theme" if build=theme), and either "Visit site ↗" (only if `liveUrl`) or nothing. Same hover/tilt motion as existing cards but lighter. DRAFT badge shows on staging as usual.
5. **Education page** — on `/industries/education/` add PEERLEARNZ to the related-work list (draft rules apply).
5b. **About page** — add one line to the founder/team section: "Pavan has run his own web studio, WebArrow Design Solutions, since 2022." [CONFIRM start year with Pavan — Gmail shows the profile existed by Dec 2022; it may be older]. No WebArrow card in /work/.
6. **Industries strip** (Home, below logos/trust area): "Industries we've built for" — derive the list from `industry` of entries that are visible in the current build (so production only shows confirmed ones). Text chips with small icons, no logos.
7. Do NOT touch any existing entry, the hero, nav, or footer. `npm run build` must pass with `PUBLIC_INCLUDE_DRAFTS=true` and without. Commit, push, stop.

## PHASE 5b.1 — Education page fixes (browser review of `99c8dda`, Claude, 2 Dec 2026)
Do FIRST in the 8d run, commit separately as `Phase 5b.1: education page fixes`.
1. **Wrong visual (HIGH).** "SchoolDesk at a glance" renders the generic CRM pipeline (LEADS / OPEN / WON, "Acme Co", "Deal closed") while the copy promises fee bars, attendance and an enquiry toast. Replace it with the SchoolDesk dashboard visual already used in the SchoolDesk showcase (Enquiries / Fees due / Present % / Notices, recent enquiries list, weekly attendance bars), animate: fee bars grow → attendance % counts up → toast "New enquiry · Nursery · just now". No "Acme", no "Deal".
2. **"Schools we've worked with" lists "SchoolDesk ERP".** That is our product, not a school. Show schools only (Little Daffodils, Little Intellects; later PEERLEARNZ under "Ed-tech we've worked with" or as a third chip labelled "Ed-tech").
3. **Privacy FAQ claims features we haven't confirmed** ("audit logs", hosting region). Keep the FAQ as DRAFT but change the note to `[CONFIRM with Pavan — SchoolDesk is his product: roles? audit log? where hosted? retention?]` and remove "audit logs" from the placeholder answer until confirmed.
4. **Horizontal overflow at 1024px:** a showcase floating card (`.showcase-card w-[min(17.5rem,85vw)]`) in "Education work" sticks out 21px (scrollWidth 1030 vs 1009). Clamp floating cards inside the showcase frame at lg (or hide the outermost card between 1024–1279px). Verify `scrollWidth === clientWidth` at 1024, 1280, 1440 and 375.
5. **Hero has no visual** — every other top-level page has a code-built visual; this landing page (the one we'll send to schools) opens with text only. Add a right-column visual on lg+: a phone showing the branch picker ("Choose your nearest branch") with a SchoolDesk "New admission enquiry" toast sliding in from the side — reuse existing showcase pieces, ≤ 6 KB extra JS, reduced-motion = static end state. Mobile: visual goes below the CTAs, smaller.

## PHASE 8d.1 — Fixes from browser review of staging build of `f2a0a10` (Claude, 3 Dec 2026)
Commit as `Phase 8d.1: archive + O'Luna fixes`. Do NOT touch the hero, nav, footer or other case studies.
1. **Status rule (Pavan, 3 Dec): no past website shows "In development".** Add `'delivered'` to the work `status` enum. Pills:
   - `live` → "LIVE" + "Visit site ↗" — ONLY when the site is reachable today (Digital Strategiez, PEERLEARNZ, Little Intellects, WorkUtilities, PlayHubPlace, NeuralNext).
   - `delivered` → "DELIVERED", no link — built and handed over, but no working public URL today (FK Healthcare, Lorven Realty, Saanvi Group (domain is for sale — never link), Amma Devi, Vedas Rapsh Tech (live site changed), Atla).
   - Little Daffodils: built and waiting for launch → `delivered` + pill text "LAUNCHING SOON", link to the preview `school.iampavan.com` labelled "Preview ↗".
   - ReturnsReady: stays DRAFT (not confirmed yet), status unchanged.
   - Never show "LIVE" for a site that doesn't load. When Pavan sends a working URL for a delivered site, switch it to `live`.
   - Pavan (3 Dec): if a live site has any problem (changed by the client, broken, placeholder text), it is `delivered` with NO link. No redirects, no hosted copies.
1b. **Park NeuralNext and ReturnsReady (Pavan, 3 Dec — not ready, no screens).** Explicit instruction: MOVE (not delete) `src/content/work/neuralnext.md` and `src/content/work/returnsready.md` to `docs/parked-work/` (create the folder) with `git mv`, so they can come back later. Remove/adjust anything that breaks: "next project" links, filter counts, industries strip (Enterprise AI / Fintech-tax chips disappear automatically if derived), sitemap. Both builds (with and without drafts) must pass and no page may link to `/work/neuralnext/` or `/work/returnsready/`.
2. **Archive card copy reads like a dev inventory.** Buyers don't care about "five pages plus contact mailer" or "HTML + Bootstrap + GSAP + Swiper". Card summary = one plain line about the client and what the site does for them (≤ 110 chars, no stack, no page count). Move stack to a small mono meta line under the pills (max 3 items). Remove internal/defensive text from public copy: "(not a custom design from scratch)", "Screenshots only from the delivered build — the live site has since been…", "Live at digitalstrategiez.com" (the link already says it). The THEME pill is enough for theme builds.
3. **Section subtitle:** replace "Compact archive of past client sites — screenshots and live links where available." with "More sites we've designed and built for clients across industries."
4. **FK Healthcare thumbnail shows a popup/modal over the page.** Re-capture with the popup closed (click its close button or remove the overlay element before the screenshot).
5. **O'Luna case study:**
   - Challenge text ("paper tickets and ad-hoc chats…") was invented — nobody gave us that. Replace with `[CONFIRM challenge with Pavan]` (staging only) until Pavan writes it.
   - The internal note "Client demo — not a live production URL… Keep permissionConfirmed: false until Pavan confirms…" is rendering in the public Approach/Solution area. Remove it from content; internal notes go only in `[CONFIRM …]` markers.
   - Solution section is empty (just "SE" initials). Fill it with a 4-image gallery from the real screens: Waiter Floor View, Waiter Menu & Order, KDS Queue, Admin Financial Report (log in through the UI, PIN 0000). Right now the gallery repeats the same desktop fold image 3×.
6. **Production guard (new, important).** The About page is NOT a draft and currently contains "PLACEHOLDER —" text and a `[CONFIRM …]` note, so production would leak them. Add `scripts/check-placeholders.mjs` that scans `dist/**/*.html` after build and FAILS the build if it finds `PLACEHOLDER` or `[CONFIRM` — only when `PUBLIC_SITE_ENV=production`. Wire it into `npm run build:prod`. Staging keeps showing them. Add a line to AGENTS.md: "Never write internal notes into public copy; use [CONFIRM …] markers only."
7. Report must include the GitHub Actions run number + link (or say "Actions not triggered"). "Pushed" alone is not a deploy.

## PHASE 8d.2 — Stock Analyzer (Pavan's trading tool) as a portfolio product (Claude, 3 Dec 2026)

Two parts, run in two different Cursor projects. Do A first.

### 8d.2-A — run in the `/Volumes/Work/Pavan/Stock_analyser` project (NOT this repo)
Goal: screenshots of the app with **fictional demo data**, without the paused production DB, without Kite/Zerodha, without touching production.
Safety: work on a NEW git branch `demo-mode`. Do not change `main`, do not deploy, do not touch or commit `backend/.env`, do not call any real API.
1. Frontend only: add `VITE_DEMO=1` mode. In `frontend/src/api/client.js` (axios + the raw `fetch` calls), when demo mode is on, answer from local fixtures in `frontend/src/demo/fixtures/*.json` instead of the network. Disable WebSocket/SSE streams (`/prices/stream`, `/screener/stream`) and push notifications in demo mode; `KiteGate` / auth must pass straight through in demo mode.
2. Fixtures — only what these screens need: `/dashboard`, `/market/indices`, `/market/nifty`, `/kite/status`, `/analyses/recent`, `/analyse/:symbol`, `/analysis/history/:symbol`, `/price/:symbol`, `/screener`, `/screener/breakouts`, `/stock-universe`, `/nifty50-list`. Anything else → empty but valid shape (no crashes, no error toasts).
3. **Fictional tickers only** — e.g. `NOVA`, `ORBIT`, `KESTREL`, `MERIDIAN`, `ATLASX`, `QUILL` with made-up prices. NO real Nifty 50 company names or symbols anywhere in the screenshots (no real BUY/SELL calls on real stocks). Index ticker bar: label it "DEMO INDEX".
4. Add a small fixed "DEMO DATA" pill in the corner of the layout when `VITE_DEMO=1`.
5. Do NOT capture Trades, Analytics (win rate / P&L / equity curve) or Backtest results — even fake performance numbers read as performance claims.
6. Playwright script `frontend/scripts/demo-screens.mjs`: run `vite` with `VITE_DEMO=1`, capture WebP (q82) desktop 1440×900 + one mobile 390×844 of: Dashboard, Analyze (one stock: score gauge + indicator breakdown + price chart), Screener (table + breakouts tab). Save to `/Volumes/Work/KR Designing/GR Designing Website/src/assets/work/stock-analyzer/`.
7. Commit on `demo-mode` only. Report the file list.


### 8d.2-A.1 — screenshot polish (run in Stock_analyser, branch demo-mode) — Claude review of the 8 screenshots, 3 Dec
1. Price chart fixture is a perfect sine wave with identical volume bars — looks fake. Generate a seeded random walk (gentle up-trend, realistic candles/closes, varied volume, EMA20/50/200 computed from that series).
2. Dashboard stats show TOTAL TRADES 0 / WIN RATE 0.0% / PROFITABLE CALLS 0 — reads as broken. In demo mode hide that stats row (do NOT fill it with fake performance numbers).
3. Dashboard "Kite connected · Demo" with a red "Reconnect" button — in demo mode show only a neutral "Demo mode" chip, no Reconnect.
4. Keep the yellow "Signals not validated…" banner as is (it is honest). Re-capture the same 8 files, commit on demo-mode, stop.

### 8d.2-B — run in this repo (GR Designing Website)
1. Add work status `'private'` → pill "PRIVATE TOOL", no link, browser bar "Private".
2. New entry `src/content/work/stock-analyzer.md`: title "Stock Analyzer", client "GR Designing" (own product), type `product`, status `private`, tier `featured`, industry "Fintech", services `apps, ui-ux`, `permissionConfirmed: true` (own product — but keep `[CONFIRM year]` if unknown), screenshots from `src/assets/work/stock-analyzer/`, frame `browser`. Showcase/cover screenshot = `analyze-nova-desktop` (score gauge + breakdown); gallery order: analyze, screener, screener-breakouts, dashboard; mobile = analyze or screener mobile.
   - Summary: "A private market-data dashboard: live prices, an indicator-based scoring engine and a screener, built as a fast installable web app."
   - Facts you MAY use (from the code): live prices over WebSocket, Nifty 50 universe, indicator score with breakdown, screener with breakouts and mean-reversion views, backtest & optimiser, trade journal, AI weekly review, push notifications, installable PWA, PDF reports. Stack: React 18 + Vite + Tailwind + Recharts; Node/Express API.
   - Showcase cards: "Live prices over WebSocket", "Score breakdown per stock", "Screener: breakouts & mean reversion", "Installable web app (PWA)".
   - FORBIDDEN on the page: accuracy, win rate, returns, profit, "signals you can trade", any buy/sell recommendation, any real stock name. Add one line in the case study: "Demo data shown. This is a private analysis tool, not investment advice."
3. Both builds must pass; placeholder guard must pass for production. Report the Actions run number + link.

## PHASE 8d.2-C — Stock Analyzer fixes (browser review of `899078e`, Claude, 3 Dec)
Pre-step: 8d.2-A.1 was SKIPPED — the screenshots on the site are still the old ones (sine-wave chart, "Win rate 0.0%" row, red Reconnect). Run 8d.2-A.1 in the Stock_analyser project first, then do this in this repo. Commit as `Phase 8d.2-C: stock analyzer fixes`.
1. **Invented challenge — remove.** "Day-to-day market watching was split across terminals, spreadsheets and ad-hoc charts…" was never given to us. Replace with this factual text (from Pavan): "Pavan wanted one private place to test a swing-trading scoring idea on the Nifty 50 — live prices, a transparent score and a screener — and to measure it honestly with paper trades and backtests before risking real money."
2. **Year is wrong.** Git history: built Jun–Aug 2026 (52 commits). Set `year: 2026`. Add to Overview: "Built over about three months (52 commits)."
3. Approach: remove "Screenshots use fictional demo tickers only." from the Approach paragraph (the disclaimer line under it already covers this).
4. Re-run the screenshot import after 8d.2-A.1 so the new images replace the old ones (same filenames).

## PHASE 9 — Pavan's 10-point list + Claude review (3 Dec 2026)
Run as 3 separate commits: 9a, 9b, 9c. Report the Actions run number after each push (or do the manual deploy-staging publish if Actions doesn't trigger).

### 9a — Layout fixes (commit `Phase 9a: footer, nav, industries, floating CTA`)
1. **Duplicate CTA.** Every page ends with the "Have a project in mind?" section AND the footer repeats "Have a project in mind?" + Start a project + WhatsApp. Remove the CTA block from the footer. Footer starts with the link columns.
2. **Footer wordmark "Designing" is invisible** (dark stroke on the ink background — 3rd attempt at outline text). Stop using outline text here: "GR" stays accent, "Designing" = solid `--color-on-ink` fill, no stroke. Same problem in the HOME HERO: the outlined "design" in "We design and build" is too faint on the paper background — use a 2px stroke in `--color-ink` at full opacity (fill = paper, `paint-order: stroke fill`), and check it reads clearly at 375px and 1440px.
3. **Footer "© 2026 · SINCE PLACEHOLDER"** → `[CONFIRM founding year with Kiran]` marker (staging only; the production placeholder guard will block it until filled).
4. **Nav alignment.** Services ▾ and Industries ▾ buttons sit 2px lower than the links (centre y 38 vs 36 at 1440px). Make all nav items the same height with `inline-flex items-center`, and replace the text "▾" with the same 12px SVG chevron used elsewhere (rotates on open). Measure: every item's vertical centre must be equal.
5. **Industries — show all.** Single source: `src/data/industries.ts` (slug, name, icon, one line) for: Education, Healthcare, Restaurants, Real estate & construction, Marketing agencies, Corporate groups, NGOs, IT training, Import & export, Fintech, Online tools, Games & entertainment.
   - New page `/industries/` — grid of all industries; each card shows the count of visible projects and links to `/work/?industry=<slug>` (add that filter to the Work page, URL-driven, works with JS off by showing all).
   - Education keeps its dedicated page (`/industries/education/`); the card links there instead.
   - Header Industries dropdown + mobile menu + footer column: list all industries that have ≥1 visible project in the current build (production shows only confirmed ones), + "All industries →".
   - Do NOT create thin per-industry pages for the others.
6. **Floating CTA (bottom-right).** Pill button "Let's build yours →" linking to `/start-a-project/`. Appears after the user scrolls past the hero (≈ 70% of the first viewport), hides while the page-end CTA section or the footer is in view, never shows on `/start-a-project/` and `/contact/`. Accent bg + ink text, shadow, 48px tall, safe-area aware on mobile (bottom: max(16px, env(safe-area-inset-bottom))). Slide/fade in 200ms; reduced motion = no slide. Must not overlap the staging pill (bottom-left) or cookie/other UI.
7. **Orange buttons keep DARK text — decided, don't switch to white.** Measured: white on #FF5A1F = 3.1:1 (fails WCAG AA for button-size text), ink #0E0E10 on #FF5A1F = 6.2:1 (passes). Make sure ALL accent buttons use `--color-accent-ink`.

### 9b — Contact/enquiry email (commit `Phase 9b: enquiry email endpoint`)
Today `PUBLIC_FORM_ENDPOINT` is empty, so both forms only fall back to WhatsApp — no email reaches anyone.
1. Add `public/api/enquiry.php` (Hostinger PHP): accepts POST from both forms (ContactForm, EnquiryForm), validates server-side (name, email or phone, message length), honeypot field + minimum 3-second fill time, simple per-IP rate limit (5 per hour, file-based in a non-public folder), JSON response.
2. Sends one email via PHP `mail()` with: From = a mailbox on the hosting domain (config), **Reply-To = the visitor's email**, subject `New enquiry — <name> — <service>`, plain-text body with all fields + page URL + time (IST).
   - Recipients from `api/enquiry-config.php`: production → To `info@grdesigning.com`, CC `pavan.webdesigns@gmail.com`; **staging → To `pavan.webdesigns@gmail.com` only** (so test submissions never reach Kiran's inbox). Choose by host name.
3. Set `PUBLIC_FORM_ENDPOINT=/api/enquiry.php` in the workflow env for staging and in `build:prod`. Forms: loading state, success message, and on any failure show the WhatsApp fallback with the message prefilled.
4. `.htaccess`: block direct GET on `/api/*.php` except POST; deny access to the rate-limit folder.
5. Test on staging with a real submission and report: HTTP status + whether the mail arrived at pavan.webdesigns@gmail.com (ask Pavan to confirm the inbox). Add to `docs/CONTENT_FROM_KIRAN.md`: "[CONFIRM] production host runs PHP and allows mail() — else switch to SMTP".

### 9c — Dark mode (commit `Phase 9c: dark mode`)
1. Default = LIGHT for every first-time visitor (do not follow prefers-color-scheme). Toggle in the header (sun/moon icon button, 44px, aria-pressed, label "Dark mode"), also in the mobile menu. Choice saved in localStorage (wrapped in try/catch).
2. No flash: tiny inline script in `<head>` sets `data-theme` before paint.
3. Tokens: add `[data-theme="dark"]` overrides in `tokens.css` only (no per-component hardcoded colours): paper → near-black (#0E0E10 range), ink → off-white, surfaces one step lighter than the page so cards still separate, borders visible, accent unchanged, accent-ink stays dark. Sections that are already ink-coloured in light mode (footer, dark bands) must still look distinct in dark mode (use a slightly lighter surface).
4. Check: every text/background pair ≥ 4.5:1 in dark mode (run Lighthouse a11y on `/`, `/work/`, `/industries/education/`, one case study, in dark mode via the toggle state). Showcase cards, code-built visuals, form fields, focus rings, DRAFT/status pills and the hero outline word must all read clearly. Screenshots/device frames unchanged.
5. View Transitions: theme persists across page navigations with no flicker.

### 9a.1 — fixes from browser review of `0ff88b4` (do FIRST in the 9b run, commit separately `Phase 9a.1: industry filter`)
1. **Industry filter is broken for 7 of 12 industries.** `/industries/` links to `/work/?industry=healthcare` etc., but the Work page filter only knows the featured grid's industries (Education, Restaurants, Fintech, Online tools, Games). Healthcare, Real estate, Agencies, Corporate, NGOs, IT training, Import & export open the UNFILTERED page. Fix: the filter (chips + `?industry=`) must cover featured AND "More client work" archive cards. Chips = every industry with ≥1 visible project. When a filter is active and no featured project matches, hide the featured grid, show "No featured case study yet — client sites below" and the matching archive cards. Unknown slug → show all + no active chip.
2. Copy: "Games, venues and entertainment" → "Games and entertainment sites" (we have no venue work). Check the other 11 one-liners against real projects only.
3. Mobile floating CTA is icon-only (52px) — make sure it has `aria-label="Let's build yours — start a project"`.

## PHASE 10 — Real content everywhere + footer/marquee + SchoolDesk (Claude, 3 Dec 2026)
Commit as `Phase 10: real content`. Run AFTER 8d.2-C, 9a.1, 9b, 9c.
1. Apply `docs/CONTENT_FINAL.md` exactly. Every "PLACEHOLDER" string must be gone from non-draft pages. The only markers allowed are `[CONFIRM A#]` items from its Open answers list (staging only). Production placeholder guard must pass for everything except those A# items — list in the report which A# block the production build.
2. Footer Industries column: show the first 5 (Education, Healthcare, Restaurants, Real estate & construction, Fintech), then "All industries →" (/industries/).
3. About: remove the WebArrow line under Pavan completely (data + render).
4. Client marquee: true infinite loop — duplicate the track, animate translateX(0 → -50%) linearly, no gap/jump at the seam, pause on hover/focus, speed ≈ 40px/s, reduced-motion = static wrapped list. Source = CONTENT_FINAL.md "Client strip".
5. SchoolDesk: the case study and the Education page still use the code-built demo dashboard. Replace with REAL screenshots once `docs/CASE_STUDIES.md` has the SchoolDesk screenshot source (see 10b). Do not start this item until that source is filled in.

### 10b — SchoolDesk REAL screenshots (source found, Claude, 3 Dec 2026)
Source: **https://admin.littleintellects.in/** — SchoolDesk demo instance with SAMPLE data (login page says "Demo access — any password works", every screen shows "DEMO · SAMPLE DATA"). Use the "QUICK DEMO ACCESS" buttons — never type real credentials.
1. Extend `scripts/screenshots.mjs` with a `schooldesk` job (Playwright, 1440×900 desktop + 390×844 mobile, WebP q82, wait for charts to finish animating ≈ 2.5 s):
   - Click "Admin (Naveen)" → capture `#/` Dashboard, `#/enquiries` (CRM pipeline), `#/fees`, `#/attendance`, `#/students`.
   - Log out → click "Parent" → capture the parent home on mobile 390×844.
   - Close the "Start demo tour" popup / any toast before each capture. Keep the "DEMO · SAMPLE DATA" chip visible.
   - Save to `src/assets/work/schooldesk/`.
2. SchoolDesk case study: showcase `screenshot` = dashboard; frame `browser`; keep the floating feature cards, update them to real modules: "Enquiries → admissions pipeline", "Fees, dues & reminders", "Attendance across 2 branches", "Parent app". Gallery = enquiries, fees, attendance, students + parent mobile. Remove the code-built demo dashboard from this case study. Browser-frame address bar must read "SchoolDesk · Demo" — never show admin.littleintellects.in anywhere on the site (no link, no URL text). Caption under the gallery: "Sample data — no real student information."
3. Same real dashboard screenshot replaces the code-built dashboard in: Home featured SchoolDesk card, Work grid SchoolDesk card, Education page "SchoolDesk at a glance" (keep the animated enquiry toast on top of the screenshot).
4. Facts you may add (verified on the demo): 16 modules (Dashboard, Reports, Enquiries, Students, Attendance, Fees & Payments, Communication, Day Care, Transport, Classes & Timetable, Exams & Reports, Calendar & Events, Staff & HR, Finance, Inventory, Settings); 5 roles (Admin, Principal, Accountant, Teacher, Parent); branch switcher (Alkapur Township / Narsingi). Do NOT quote the sample numbers (440 students, ₹18.4L…) as real results.
Commit as `Phase 10b: SchoolDesk real screenshots`.

### 10b.1 — SchoolDesk screenshots are all the SAME image (browser review of `0dd6f8a`, Claude, 3 Dec)
md5: dashboard/enquiries/fees/attendance/students-desktop.webp are byte-identical (e4b4523c…). They all show the Dashboard with the "DEMO TOUR · STEP 1 OF 10" popup dimming the page — the tour blocked navigation. `parent-mobile.webp` shows the ADMIN dashboard (logout never happened).
1. Before the first capture click the tour's "Skip" (or set whatever localStorage flag the app uses to mark the tour done). Navigate by clicking the sidebar links, then wait for that page's own heading ("Enquiries & Admissions", "Fees & Payments", "Attendance", "Students") before capturing.
2. Parent: open the avatar menu → log out (or clear storage and reload `#/login`), click "Parent" quick access, wait for the parent home, capture at 390×844.
3. After capturing, compute md5 of every file and FAIL the script if any two are identical. Also fail if any capture contains the text "DEMO TOUR".
4. Rebuild; case study gallery must show 5 different screens + parent mobile.
5. Enquiry email (9b): the staging mail arrived (Inbox → Updates) but is sent as `noreply@grdesigning.com` from Pavan's Hostinger — that domain's SPF doesn't cover this server, so it may land in spam later. Staging From = `noreply@iampavan.com`; production From = a mailbox on the production host's domain (`[CONFIRM A11 with Kiran]`, add A11 to CONTENT_FINAL.md Open answers).
Commit `Phase 10b.1: distinct SchoolDesk screens`.

## PHASE 11 — Demo-ready staging: no DRAFT badges, new hero, blog (Claude, 3 Dec 2026)
Commit per item group: 11a, 11b, 11c. Report Actions run number + link for each push (AGENTS.md rule).

### 11a — Remove visible draft scaffolding from staging (Pavan: "no DRAFT tags — real content or remove")
1. Add env flag `PUBLIC_SHOW_DRAFT_MARKERS` (default **false**, also false on staging). When false: hide every DRAFT badge/tint and every `[CONFIRM …]` marker in the UI. The DATA rules don't change: unconfirmed work entries still render on staging and are still excluded from production; the production placeholder guard stays.
2. Where a `[CONFIRM A#]` marker is the ONLY content of an element, hide that element when the flag is false (e.g. footer "Since" → hide the "Since" part, show "© 2026 · Hyderabad · Privacy"; office hours line → hide). Never show an empty label.
3. Remove the "STAGING — not the live site" pill completely (keep noindex meta, `robots.txt Disallow: /`, and the `PUBLIC_SITE_ENV=staging` logic — only the visible pill goes).
4. Grep the built staging HTML for `DRAFT`, `[CONFIRM`, `PLACEHOLDER`, `STAGING` (visible text only) — report counts; all must be 0 except inside `<meta>`/comments.

### 11b — Hero: 3 lines + rotating word
Current H1 wraps to 4 lines at 1440px ("We design and build / digital products / people actually / enjoy using."). New H1 = exactly 3 lines on desktop (≥1024px):
- Line 1: "We design & build"
- Line 2: rotating word in the existing outlined style: **websites → apps → portals → CRMs → brands** (loop)
- Line 3: "people enjoy using." (keep the hand-drawn underline on "enjoy")
Rules:
- Rotation: vertical slide-up mask (outgoing word slides up and out, incoming slides up from below), 2.2 s per word, ease `power3.inOut`, GSAP in the hero module (no new library). Pause rotation when the hero is off-screen or the tab is hidden.
- No layout shift: line 2 width/height fixed to the widest word (measure once; CLS must stay 0). Centred.
- Accessibility: H1 has the full sentence for screen readers — `<span class="sr-only">We design and build websites, apps, portals, CRMs and brands people enjoy using.</span>`; the animated words are `aria-hidden="true"`.
- `prefers-reduced-motion`: no rotation, line 2 shows "digital products" statically.
- Mobile (<768px): allowed to wrap to 4 lines max; rotating word must never overflow the viewport (scale font with clamp()).
- SplitText intro animation still runs on lines 1 and 3; the hero build animation and LCP must not regress (check Lighthouse mobile LCP ≤ 2.5 s on staging).

### 11c — Blog live
1. Replace the 4 placeholder posts with the files in `docs/blog-drafts/` (copy frontmatter + body exactly into `src/content/blog/*.mdx`):
   - `school-erp-preschools` — published 2026-12-03
   - `static-vs-wordpress` — published 2026-12-03
   - `one-website-five-branches` — draft, date 2026-12-17 (second post of December)
   - `website-cost-hyderabad-2026` — stays draft (needs Pavan/Kiran's real price ranges)
2. Nav/footer "Blog" link threshold: change from ≥4 to **≥2 published posts**.
3. Blog index: card per post (title, description, date, reading time, tag), newest first. Post page: reading time, author name, "Related" (same tag) and the end-of-post CTA linking to the post's own CTA target. Article JSON-LD (BlogPosting) with datePublished/author/publisher.
4. Internal links in posts (`/industries/education/`, `/start-a-project/`) must resolve. Add both published posts to the sitemap; drafts never in production.

## PHASE 12 — UI8 craft pass (selective) (Claude, 3 Dec 2026)
Source: UI8 MCP design guide + craft guides (ui-review, unslop-design, marketing-pages), checked against staging Home at 1440px. We adopt the rules that fix real problems and KEEP our signatures (outlined rotating word, hand-drawn "enjoy" underline, code-built product visuals, numbered section labels) — those are deliberate brand choices (spec D10/D12/D14), not slop. No stock photos (D12 stays). Commit `Phase 12: UI8 craft pass`, report Actions run.
0. **Hero rotating word is the weakest word in the headline (browser review of `e2d1f87`).** At 1440px it has the same size/weight (93.6px / 600) as lines 1 and 3, but as a 2px outline on paper it reads lighter and smaller than the solid black lines around it — the key word looks like a ghost. Change the rotating word to a **solid accent fill** (`--color-accent`, no stroke), same size/weight, keep the slide-up rotation. Check contrast of accent on paper for large text (≥3:1) in light and dark mode.
0b. **Blog on staging lists the Dec 17 draft** ("One website, five branches") without a badge now that markers are hidden, so it looks published with a future date. On every build, list only posts with `draft: false` AND `date <= build date`; draft posts can still be opened by direct URL on staging.
1. **Home is too long: 9 content sections + hero.** Remove "05 — Numbers / Proof, not fluff" (only 2 verified numbers = weak stat strip; keep "12+ years" as one line in the About teaser instead) and remove "06 — Testimonials / What partners say" from Home until a real testimonial exists (A10). New order: Hero → Clients marquee → Selected work → Services → Industries → Process → About teaser → CTA.
2. **Section label numbering bug:** "03 — Industries" and "03 — Services" both exist. Generate the numbers automatically from section order (no hard-coded numbers) on every page.
3. **Text too small:** Home renders 99 text nodes at 12px and 5 at 9px. Minimum 14px for any real text (labels, meta, pills, footer legal); body stays 17px. Exception: the decorative mock-UI text inside code-built visuals (hero Build animation, showcase cards) — those containers get `role="img"` + `aria-label` + `user-select:none; pointer-events:none` so they're treated as illustrations.
4. **Motion restraint (marketing-pages rule):** remove scroll-triggered fade-up/translate reveals on static content sections (headings, paragraphs, cards). KEEP: hero intro, rotating word, Build animation, showcase hover/hotspots (user-driven), marquee, button micro-interactions. Hero intro + Build animation play **once per session** (`sessionStorage`); on later page views in the same session show the end state instantly.
5. **Scrollbar:** thin overlay scrollbar for the whole page (UI8 snippet: `scrollbar-width: thin; scrollbar-color: rgb(127 127 127 / .35) transparent;` + webkit equivalents, rounded 10px thumb). Works in light and dark.
6. **Typography:** `text-wrap: balance` on all headings (h1–h4) and `text-wrap: pretty` on paragraphs site-wide. Screenshot 1440 / 1280×720 / 390 and fix any heading that still ends with a single word.
7. **Sibling cards:** in Services, Industries and Process rows, make card titles the same number of lines and bodies the same number of lines at 1440 and 1024 (rewrite copy lengths if needed, don't shrink type).
8. **Blog:** add RSS at `/blog/rss.xml` (@astrojs/rss), linked in `<head>` and the blog index.
9. **Dead UI check:** every visible control must do something (header avatar/bell-style elements, chips that look clickable but aren't → make them plain text or remove).
10. Report before/after: number of Home sections, smallest real font size, count of scroll-triggered reveals removed, Lighthouse mobile scores.

### 12.1 — two Phase 12 items not applied (browser review of `89657bf`, Claude, 3 Dec)
Claude's fault: the Phase 12 intro said "KEEP the outlined rotating word" while item 0 said change it — contradiction. Item 0 wins. Commit `Phase 12.1: solid rotator + blog date filter`.
1. Hero rotating word (websites/apps/portals/CRMs/brands): remove the outline (`-webkit-text-stroke: 0`), solid fill `--color-accent`, same size/weight, keep the slide-up rotation and the fixed width (CLS 0). Reduced-motion static word "digital products" also accent. Verify large-text contrast ≥ 3:1 in light and dark.
2. Blog index still lists the Dec 17 draft "One website, five branches". List only posts with `draft: false` AND `date <= build date` (index, related posts, RSS, sitemap, nav count). Drafts stay reachable by direct URL on staging only.

## PHASE 13 — "Organized" layout pass (Pavan: our site doesn't feel as organised as UI8 "Webify") (Claude, 3 Dec 2026)
Measured on staging Home at 1440×900 (after Phase 12):
- Page height **12,870px ≈ 14 screens**. Hero 1,668px (1.9 screens) · Selected work 3,392px (3.8) · Services 2,504px (2.8 — pinned stacked cards, one per screen) · How we work 2,503px (2.8 — pinned horizontal scroll for 5 short steps) · CTA 478px.
- Heading system is inconsistent: hero + CTA centred, all others left; Industries h2 is 28.8px while other h2s are 50.4px; CTA h2 115px.
- Too many layout "modes" on one page: centred hero, marquee, big alternating showcases, dark pinned stack, horizontal scroller with huge outlined numerals, chips, dark CTA band.
Webify (UI8, Figma — use only as a LAYOUT reference; no stock photos, keep our fonts/colours/tokens) feels organised because: one container width, one section rhythm, every section header styled the same, short sections, one card style, no scroll theatre.

Keep: content, brand colours/fonts, hero rotating word (solid accent per 12.1), Build animation, real screenshots, floating CTA, dark mode. Change the LAYOUT SYSTEM:
0. **Brand orange (from 12.1 review).** 12.1 changed `--color-accent` globally from #FF5A1F to #E84E12 — that darkens every button, the logo dot and all accents, and makes dark mode WORSE (#FF5A1F on ink = 6.2:1, #E84E12 = 5.1:1). Brand colour changes need Kiran's OK. Fix: restore `--color-accent: #ff5a1f` (light + dark) and add `--color-accent-text`: #e84e12 in light mode, #ff5a1f in dark mode. Use `--color-accent-text` ONLY for accent-coloured text (hero rotating word, text links in accent); buttons/fills keep `--color-accent`.
1. **One container** `max-width: 1200px` + gutter for every section (hero too). **One section rhythm**: 120px top/bottom desktop, 80px tablet, 64px mobile. **One section header component** used everywhere: auto-numbered label (14px mono) + h2 (same size on every section, ~48px desktop / 32px mobile) + optional one-line intro (max 60ch) — all **centred**, matching hero and CTA. Industries h2 becomes the same size as the others.
2. **One card style**: same radius, border, background, padding, hover (lift 2px + shadow) for work, services, industries, process, blog cards.
3. **Hero ≤ 1.3 screens**: tighten spacing; the Build animation frame sits directly under the CTAs at max 1000px wide and is cropped to ~520px tall.
4. **Selected work ≤ 1.6 screens**: replace the 6 full-height alternating showcases with a 2-column grid of 4 featured cards (SchoolDesk, Little Daffodils, O'Luna POS, Stock Analyzer): screenshot in a browser frame (16:10) + name + one line + 2 tags. The full showcase with floating cards stays on each case study page. Button "View all work →".
5. **Services ≤ 1 screen**: remove the pinned stacked cards. 2×2 grid of equal cards (icon, title, 2-line description, "Explore →"). Light background (drop the dark band here — the only dark bands left are the footer and the final CTA).
6. **Industries**: chips row stays, centred under the standard header, max 2 rows at 1440 + "All industries →".
7. **How we work ≤ 0.7 screen**: remove the pinned horizontal scroll and the big outlined numerals. 5 equal columns on desktop (3+2 on tablet, stacked list on mobile): small icon, step title, 2-line body, connected by a thin line.
8. **About teaser**: 2 columns — left: heading + 3-line story + "About the studio" link; right: "12+ years · 12 industries" as two plain lines (not a stat strip). 
9. Targets (report before/after): Home total height ≤ 8,000px at 1440×900; no pinned/scroll-jacked sections left on Home; every section header identical in style; Lighthouse mobile still ≥ 95 perf, CLS 0.
10. Apply the same container/header/card system to /work/, /services/, /industries/, /about/, /blog/ so every page shares the rhythm.
Commit `Phase 13: organised layout system`, report the Actions run.

### 13.1 — bugs from browser review of `37f1192` (Claude, 3 Dec) — last fixes before Kiran's demo
1. **Copy cut off with "…" in 9 places** (Home work cards: SchoolDesk, Little Daffodils, O'Luna, Stock Analyzer; all 5 "How we work" cards). Never truncate copy. Remove line-clamp/ellipsis; rewrite each line to fit 2 lines at 1440 and 1024 instead:
   - SchoolDesk: "School ERP for admissions, fees, attendance and parents."
   - Little Daffodils: "One website for a preschool with five Hyderabad branches."
   - O'Luna POS: "Waiter, kitchen and admin apps for a two-branch restaurant."
   - Stock Analyzer: "Private market dashboard with live prices and a screener."
   - Process: Discover "A call about your goals and who it's for." · Define "Written scope, timeline and quote first." · Design "Clickable designs you review with us." · Build "Fast, accessible and easy to update." · Launch & Grow "We launch, hand over and keep improving."
2. **Section numbering out of order:** "05 — Process" is followed by "04 — About". Numbers must follow on-page order (01 Clients, 02 Selected work, 03 Services, 04 Industries, 05 Process, 06 About).
3. Label spacing: labels render "01 —CLIENTS" (no space after the dash). Should be "01 — Clients".
4. Clients section header is left-aligned at 50px while every other section header is the centred SectionHeader — use the same component.
Commit `Phase 13.1: no truncation + numbering`, report the Actions run.

### 13.2 — bring personality back without the length (Pavan: Phase 13 Services/Process look plain; industry icons too small) (Claude, 3 Dec)
Do after 13.1, commit `Phase 13.2: rich services, process, industries`. Keep every Phase 13 rule (container, centred SectionHeader, no pinned/scroll-jacked sections).
1. **Services (hybrid):** bring back the dark band (`--color-ink` background, on-ink text) and the old per-service mini visuals (the product-overview mock etc. from the pre-Phase-13 stacked cards). Layout = 2×2 grid of equal dark-surface cards: left = icon + title + 2-line text + "Explore →", right/top = that service's mini visual (~40% of card). No pinning, no stacking scroll. Target height ≤ 1,100px at 1440.
2. **Process (hybrid):** bring back the big outlined numerals 01–05 (the old style), in ONE row of 5 equal columns on desktop (3+2 tablet, vertical list mobile): numeral (~96px, outline) → icon → title → the short 13.1 copy. No horizontal scroll, no pinning. Hover/focus: numeral fills with accent (transform/opacity/colour only, 200ms). Target ≤ 700px at 1440.
3. **Industries icons:** today icons are 16×16 inside 22px-tall chips (also below the 44px touch target). Make each industry a chip/tile 48px tall: 24px icon inside a 40px rounded square (accent tint background, accent icon), name 16px, gap 12px. Same treatment on /industries/ cards (icon 32px in a 56px tile).
4. Report Home total height at 1440 (target ≤ 7,500px) and Lighthouse mobile.

### 13.3 — Scroll animation back, WITHOUT pinning (Pavan chose "scroll-linked, no pin", 3 Dec)
Phase 12 removed all scroll reveals and Phase 13 removed the pinned sections. Pavan wants the scroll motion back. Rule: page height must NOT grow (Home stays ≈ 6,600px at 1440); no pin, no scroll-jacking; everything 1:1 with scroll or played once on enter. GSAP ScrollTrigger (already in the stack), transform/opacity only, `prefers-reduced-motion` = no motion (content visible). Commit `Phase 13.3: scroll-linked motion`.
1. **Reveals back (light):** section header (label → h2 → intro) and card grids reveal once on enter: y 24px → 0, opacity 0 → 1, 500ms, ease `power3.out`, stagger 80ms across cards. Start at "top 85%". Content must be visible with JS off and never stay hidden (existing `.js` + 1.5s CSS fallback).
2. **Services (dark band):** as the section scrolls through the viewport (scrub, 1:1), the 4 cards rise in sequence (y 60→0, slight scale .96→1); each card's mini visual "builds" when its card is ≥50% visible (bars grow, lines draw, the mock fills — reuse the old visual animations).
3. **Process:** a horizontal line connecting 01→05 draws with scroll (scrub, `scaleX` 0→1 from the left) while the section is in view; each outlined numeral fills with accent as the line passes it (scrubbed, reversible). Mobile (vertical list): the line runs vertically down the left side, same behaviour.
4. **Selected work:** screenshots inside the browser frames get a subtle 1:1 parallax (translateY −24px over the card's scroll range). No other scroll effects there.
5. Keep the hero intro once-per-session rule. Lighthouse mobile perf must stay ≥ 95, CLS 0; JS budget ≤ 90 KB gz. Report numbers + Actions run.

## PHASE 14 — Service pages: show ALL related work with screenshots (Pavan, 3 Dec: "/services/web-development/ lo chala websites ki screenshots levu")
Measured on staging `/services/web-development/` (after 13.3):
- "Related work" shows only the 4 FEATURED web projects (Little Daffodils, WorkUtilities, Little Intellects, PlayHubPlace) — the 8 archive web projects (FK Healthcare, Digital Strategiez, PEERLEARNZ, Lorven Realty, Saanvi Group, Amma Devi, Vedas Rapsh Tech, Atla) are missing although their entries have `services: [web]`.
- It still uses the OLD big alternating showcases (section 3,358px tall) whose floating feature cards are clipped at the card edge ("Each branch has its own…" cut off) — it never got the Phase 13 card system.
Fix (all 4 service pages via `src/pages/services/[slug].astro`), commit `Phase 14: service pages related work`:
1. Related work = every visible work entry whose `services` includes this page's key — featured first (by `order`), then archive. Render with the SAME card component as the Phase 13 Home work grid / Work page archive cards (screenshot in browser frame 16:10, name, one line, type·status tags, "Visit site ↗" only if `liveUrl`). 3 columns ≥1024px, 2 tablet, 1 mobile. Featured cards link to their case study; archive cards have no detail page.
2. Remove the old showcase blocks (and their floating cards) from service pages. Section header via `SectionHeader` ("Related work" + count line e.g. "12 websites we've designed and built").
3. If a service has 0 visible projects (Branding today), hide the Related work section entirely — no empty state.
4. Same rule for the Industries page links and Education page "Education work" (use the shared card; include archive entries).
5. Check every card image actually loads (no empty frames) at 1440 and 390; report the project count per service page + section height + Actions run.

### 14b — Hero headline in 2 lines on desktop (Pavan, 3 Dec)
Measured at 1024px: H1 font 71.7px, but the H1 box is capped at 625px wide, so it wraps to 3 lines. "We design & build" = 582px, widest rotating word "websites" = 296px → line 1 needs ≈ 900px, which fits the container at ≥1024px (≈ 960px usable; at 1440 ≈ 950px of 1200px).
1. ≥1024px: exactly 2 lines — line 1 "We design & build [rotating word]", line 2 "people enjoy using." (underline on "enjoy" stays). Remove the 625px max-width on the H1 for this breakpoint (use the container width); keep `text-wrap: balance` off for this H1 so the browser doesn't rebalance into 3 lines.
2. The rotating slot keeps a FIXED width = widest word ("websites"), word left-aligned inside the slot, so nothing moves when words change (CLS 0). Accept the small trailing space after short words; do NOT animate the slot width.
3. 768–1023px: 3 lines (current layout). <768px: current mobile layout (max 4 lines), rotating word never overflows.
4. Hero height at 1440 should drop by ~one line (~80px). Check 1024, 1280, 1440, 1920 for a clean 2-line break (no word wrapping onto a third line at any of them). Commit `Phase 14b: two-line hero` together with Phase 14 or right after it.

### 14c — Fixed nav loses its look on scroll (Pavan, 3 Dec)
Measured on staging Home at 1440 after scrolling:
- The nav bar gets `background: paper / 0.8` but `backdrop-filter: none` (no blur is applied), so section headings and screenshots show straight through it (e.g. "to put our name on" visible behind the links) — it reads as "no background".
- It also hides on every scroll-down (translateY −92px) and only comes back on scroll-up, so over long sections (e.g. the dark Services band) there is no nav at all.
Fix, commit `Phase 14c: solid glass nav`:
1. Scrolled state (after 24px): pill/bar background `color-mix(in oklab, var(--color-paper) 88%, transparent)` + `backdrop-filter: blur(16px) saturate(160%)` (with `-webkit-` prefix), 1px border `--color-line`, soft shadow (0 8px 24px rgb(0 0 0 / .06)). If `@supports not (backdrop-filter: blur(1px))` → background 97% opaque. Dark mode: same with `--color-surface`.
2. Keep it ALWAYS visible (remove hide-on-scroll-down) — it's only 72px.
3. At the top of the page (not scrolled) it may stay transparent as now; transition background/border/shadow 200ms ease.
4. Check over: hero, the dark Services band, screenshots in Selected work, the dark CTA, and in dark mode. Text/icons in the nav must stay ≥ 4.5:1 everywhere.

### 14c.1 — the blur never ships (root cause found in the built CSS) (Claude, 3 Dec)
Staging `BaseLayout.*.css` contains for the pill: `-webkit-backdrop-filter: blur(var(--header-glass-blur)) saturate(160%)` but **no unprefixed `backdrop-filter`** — the CSS minifier (Lightning CSS) collapsed the prefixed + unprefixed pair and kept only the `-webkit-` one. Chrome/Edge ignore `-webkit-backdrop-filter`, so computed `backdrop-filter` = `none` and the nav is just 88% paper with no blur (content shows through). Background, always-visible and shadow parts of 14c are fine.
Fix, commit `Phase 14c.1: ship backdrop-filter`:
1. In `Header.astro` write ONLY the standard property (`backdrop-filter: …`) in the base and pill rules — let Lightning CSS add the `-webkit-` prefix for Safari from the browserslist targets. Remove the hand-written `-webkit-backdrop-filter` lines and the `backdrop-filter: none` base declaration (use `backdrop-filter: blur(0)` or just omit it).
2. After `npm run build`, grep `dist/_astro/*.css` and confirm BOTH `backdrop-filter:blur(` and `-webkit-backdrop-filter:blur(` exist for `[data-pill=true]`. Report the grep output.
3. Also fix the CI warning: `npm ci` fails on lockfile drift and falls back to `npm install`. Run `rm -rf node_modules && npm install && npm ci` locally, commit the updated `package-lock.json` (AGENTS.md dependency rule).

## PHASE 15 — About page (browser review at 1440, Claude, 4 Dec 2026)
Current page: 4,717px. Problems found:
- Hero H1 centred but the intro paragraph sits left-aligned and offset under it; large empty area below the hero.
- "Our story" timeline graphic: the milestone labels run into each other ("2014 — Studio begins2014–2025 — Brands & website…"), the box is mostly empty gradient, and the same 4 milestones are then repeated again as cards right below it (duplicate content).
- "What you always get": plain dash list, left-aligned while every other header is centred (and still unconfirmed by Kiran — A6).
- Team: two big "K"/"P" initial circles in a 3-column grid — reads as placeholder, leaves an empty third column.
- Clients marquee repeats Home; no "where to find us" although we have a real Begumpet office.
Commit `Phase 15: about page`, use the Phase 13 system (container, SectionHeader, surface-card, 13.3 reveals). Target ≤ 4,200px at 1440.
1. **Hero:** H1 "A design & development studio in Hyderabad." in 2 lines at ≥1024px (same approach as 14b), intro centred under it (max 60ch). Below it a **real-work strip**: 4 real screenshots (SchoolDesk dashboard, Little Daffodils, O'Luna floor view, WorkUtilities) in browser frames, slightly overlapping/fanned, 1:1 scroll parallax (13.3 style). No stock photos.
2. **Our story:** 2 columns — left: the 3 story paragraphs; right: a VERTICAL timeline (2014 Studio begins → 2014–2025 Brands & websites → 2026 Design + build in one team → 2026 SchoolDesk), dot + year + title + one line, line draws with scroll. Delete the horizontal timeline box AND the duplicate milestone cards.
3. **What we believe:** keep the 4 principles, 4 equal cards in one row (2×2 on tablet), each with an icon instead of "01–04".
4. **What you always get:** 5 small cards in one row (icon + one line), centred SectionHeader. Keep the existing draft gating (shown on staging, hidden in production until A6 is confirmed).
5. **Team:** 2 cards centred (no empty third column). Photo slot: if `src/assets/team/kiran.(jpg|webp)` / `pavan.(jpg|webp)` exist, show the real photo (square, 1:1, grayscale → colour on hover); otherwise a refined monogram (initial in the brand font on a subtle surface tile, not a big orange/black circle). Add role + one line + LinkedIn link if `site.ts` has it.
6. **Visit us:** replace the Clients marquee here with a "Visit the studio" section: address card (Begumpet address, phone, email, hours only if A2 confirmed) + "Open in Google Maps ↗" link (no heavy map embed). 
7. Final CTA unchanged. Check 1440 / 1024 / 390, light + dark. Report height + Lighthouse + Actions run.

### 15.1 — Illustrated team avatars + name spelling "Kiraann" + new member Bhanu (Pavan, 4 Dec 2026)
Avatars are already in `src/assets/team/` — illustrated (cartoon) portraits approved by Pavan, NOT photos. Prepared by Claude: same style for all three, background unified to the paper tone #EEEBE4, same 4:5 head-and-shoulders crop, 800×1000 WebP: `kiraann.webp`, `pavan.webp`, `bhanu.webp`. Use them as-is (do not regenerate, recolour or crop). Commit `Phase 15.1: team avatars + Kiraann`.
1. **Spelling:** Kiran wants his name written **"Kiraann"** everywhere a visitor can see it: About team card, About story text ("In 2026 Kiraann and Pavan…"), the hero Build animation cursor label (HeroBuildFrame), blog author name, footer/meta, any alt text. Update `src/data/about.ts`, `HeroBuildFrame.astro`, blog author enum in `content.config.ts` ('Kiraann') + the posts that use it, `docs/CONTENT_FINAL.md`. Internal ids/slugs may stay `kiran` only if they never render; prefer `kiraann`.
2. **Team = 3 people, in this order:** Kiraann — role stays "Founder · Design lead [CONFIRM A5]"; Pavan — "Design & engineering"; **Bhanu — "UI/UX Designer"** (bio: leave empty/one neutral line "Designs interfaces and user flows." — nothing more until Pavan sends details). 3 equal cards in one row on desktop (no empty column now), 1 column on mobile.
3. **Avatars:** use the WebP files via Astro `<Image>` (width 400 + 800 srcset, `alt="Illustrated portrait of <Name>, <role>"`), 4:5 frame, rounded `--radius-md`, `object-fit: cover; object-position: center top` for all three. Always in full colour — NO grayscale filter (it ruins illustrations). Hover/focus (`@media (hover:hover)` only): card lifts 4px + avatar scales to 1.03 inside the frame, 200ms, off under prefers-reduced-motion. Monogram fallback stays for anyone without an avatar. The old photo-based cards/markup and any "team photo" slot text: remove.
4. Check About at 1440 / 1024 / 390, light + dark (avatar bg is paper-toned; in dark mode put the avatar on a `--color-surface` tile with 8px padding so the light image doesn't glare). Report Actions run.

### 15.2 — Strict production guard + no [CONFIRM] in structured data (Claude review of 15.1, 4 Dec 2026)
Problem: `scripts/check-placeholders.mjs` lets every `[CONFIRM A#]` pass in production. Today `dist/contact/index.html` JSON-LD has `"openingHours":"Mon–Sat, 10:00 am – 7:00 pm IST [CONFIRM A2]"` — Google would read that. A production build must never ship any CONFIRM marker. Commit `Phase 15.2: strict prod guard`.
1. **Guard:** in production (`PUBLIC_SITE_ENV` not `staging`) fail on ANY `PLACEHOLDER` or `[CONFIRM …]` (A# included) in any file under `dist/` — `.html`, `.xml`, `.txt`, `.json`, `.webmanifest`. Print the file + 60 chars of context for each hit. Remove the `allowedConfirm` exception. Staging behaviour unchanged.
2. **Data with open answers (A1–A11):** each value that is still unconfirmed gets a clean production form — e.g. `site.hours` = `{ value: 'Mon–Sat, 10:00 am – 7:00 pm IST', confirmed: false }`. Staging shows the marker next to it as today; production either omits the field (JSON-LD `openingHours`, founding year in Organization schema) or hides the line on the page. Never print the marker text inside JSON-LD, meta tags, sitemap or RSS in any env.
3. Run `npm run build:prod` and paste the guard output. It is EXPECTED to pass only after step 2; if any visible copy still needs an answer, list it in the report (do not invent the answer — Facts rule).
Report: commit, Actions run, guard output, the list of fields now hidden in production until confirmed.

### 15.3 — About page trims (Pavan, 4 Dec 2026)
Commit `Phase 15.3: about trims`.
1. **Pavan bio** (`src/data/about.ts` line ~76): replace `'UI/UX designer and full-stack developer, 8+ years building websites and web apps.'` with `'UI/UX designer and full-stack developer — designs and builds websites and web apps.'` No year count anywhere in team bios.
2. **Remove "Visit the studio"** from /about/ — the address is already in the footer. Delete `<VisitStudio … />` and its `visitIndex` from `src/pages/about.astro`, delete `src/components/about/VisitStudio.astro` if nothing else imports it. Section numbers must stay continuous (no gap). The page should end: Team → the normal CTA band → footer. Check the map/LocalBusiness data still lives where it did before (contact page / layout), only the About section goes.
3. Check /about/ at 1440 and 390, light + dark. Report commit + Actions run.

### 15.4 — Industries page: 7 groups, rich cards, honest counts (Pavan approved, 4 Dec 2026)
Why: 11 of 12 industries have exactly 1 project, and 9 of those projects are drafts (`permissionConfirmed: false`), so a production build shows "0 projects" on most cards. Fix = fewer, fuller groups + proof on each card + an honest rule for empty counts. NO new dedicated industry pages in this phase (thin pages hurt SEO); Education keeps its page. Commit `Phase 15.4: industries groups`.

1. **Regroup `src/data/industries.ts` into 7 groups** (this list drives /industries/, nav, footer, home strip and the /work/ filter — update all of them):
   | slug | name | icon | tags (sub-types, shown as chips) | match (regex on work `industry`) |
   |---|---|---|---|---|
   | `education` | Education | education | Preschools · Schools · Ed-tech | education\|preschool\|ed-?tech\|school |
   | `healthcare` | Healthcare | healthcare | Clinics · Healthcare services | health |
   | `restaurants` | Restaurants & food | restaurant | Restaurants · POS & kitchen ops | restaurant\|food |
   | `realty` | Real estate & construction | realty | Realty · Construction | real estate\|construction\|realty |
   | `business` | Business & corporate | corporate | Marketing agencies · Corporate groups · IT training · Import & export | marketing\|agency\|corporate\|training\|import\|export |
   | `ngos` | NGOs & foundations | ngo | NGOs · Foundations | ngo\|foundation |
   | `products` | Digital products | tools | Fintech · Online tools · Games | tax\|fintech\|productivity\|online tools\|entertainment\|games |
   Old slugs must keep working: `/work/?industry=agencies|corporate|training|trade` → `business`; `fintech|tools|games` → `products` (alias map in `src/lib/industries.ts`, used by the work filter). Keep the unused icons in `IndustryIcon` (no deletions needed).
   Add fields per group: `tags: string[]`, `needs: string[]` (exactly 3), `oneLine` (keep ≤ 48 chars).

2. **`needs` copy (use exactly; this is what the business usually needs, NOT a claim about a specific client):**
   - Education: "Admissions enquiries that reach the office the same day" · "Branch pages with maps, contacts and timings" · "Fees, attendance and parent updates in one system"
   - Healthcare: "Services and doctors explained in plain words" · "One-tap call, WhatsApp and directions" · "Trust signals: credentials, photos, real reviews"
   - Restaurants & food: "A menu that loads fast on any phone" · "Orders and table flow your staff can run" · "Location, timings and call buttons up front"
   - Real estate & construction: "Project pages with plans, gallery and location" · "Enquiry forms that capture every lead" · "Proof of delivered projects"
   - Business & corporate: "Who you are and what you do in ten seconds" · "Service pages written for how clients search" · "Enquiries that land in the right inbox"
   - NGOs & foundations: "The cause and the impact, up front" · "Clear ways to donate, volunteer or contact" · "Events and updates that are easy to post"
   - Digital products (our own): "Simple screens people come back to" · "Fast on a phone, no install needed" · "Designed, built and run by our own team"
   oneLine: Education "Preschools, schools and ed-tech" · Healthcare "Clinics and healthcare services" · Restaurants "Restaurant POS and kitchen ops" · Realty "Realty and construction websites" · Business "Agencies, groups, institutes and trade" · NGOs "NGO and foundation websites" · Products "Our own tools, apps and games".

3. **/industries/ card (rich):** icon + name + oneLine + tag chips + the 3 `needs` as a short list + "Our work" row: up to 3 publishable project names from that group (link to `/work/<slug>/` for featured, or the live URL for archive with `liveUrl`), and ONE thumbnail = the first publishable project's real screenshot (never `placeholder-work-*.png`; if none, no image). Card link: Education → `/industries/education/`; others → `/work/?industry=<slug>`.
   **Honest count rule:** count = publishable projects in the current build (`getPublishableWork`, same as today). Count ≥ 1 → "N project(s)". Count 0 → hide the number and the "Our work" row, show the text link "Ask for examples →" to `/start-a-project/?industry=<slug>`, card link goes there too. Never print "0 projects" anywhere (also check nav/footer/home strip).
   Layout: 2 columns on desktop (cards are taller now), 1 on mobile; Education card first; equal heights per row; keep `surface-card`, `data-reveal`.

4. **Two new sections on /industries/ under the grid** (use `SectionHeader`, continuous numbering):
   - "How we work with your industry" — 3 steps: (1) "Learn how you run" — "Who calls you, what they ask, what slows the office down." (2) "Design for your customer" — "Pages, forms and screens in the words your customers use." (3) "Build, launch, stay" — "Hosting, small changes and support after launch."
   - "Don't see your industry?" — one line "We start from how your business runs, not from a template." + primary button "Talk to us" → `/start-a-project/` + WhatsApp secondary. Then the normal CTA band is NOT repeated (remove `CTASection` from this page if it duplicates).

5. **SEO:** page title "Industries — websites, apps & ERP for Hyderabad businesses"; description lists the 7 groups; add `ItemList` JSON-LD of the 7 groups (name + url). No CONFIRM text in JSON-LD.

6. Check: staging build (drafts visible) AND `build:prod` (drafts hidden) — paste the /industries/ card counts from BOTH builds in the report. /work/ filter with old and new slugs. 1440 / 1024 / 390, light + dark. Report commit + Actions run.

### 15.5 — Nav dropdowns: 2-column industries + scroll fix (Pavan, 4 Dec 2026)
Bug: in the Industries dropdown (Header.astro, `#header-industries-panel`) the mouse wheel scrolls the whole page, not the list. Cause: Lenis smooth scroll captures wheel events; the list has `overflow-y-auto` but no `data-lenis-prevent`. Commit `Phase 15.5: nav dropdowns`.
1. **Industries panel (xl+):** 2-column grid instead of one long list — `grid grid-cols-2 gap-[var(--space-1)]`, panel width `min(40rem, calc(100vw - 2*var(--gutter)))`. 7 groups = 4 rows, so NO inner scroll on normal screens; keep `max-h-[min(70vh,32rem)] overflow-y-auto overscroll-contain` only as a fallback for short windows. Drop the mono uppercase oneLine under each name → use the normal small muted sans (oneLine reads easier, and 2 columns need less height). Footer row "All industries →" spans both columns. Make sure the wider panel doesn't run off-screen at 1280: anchor it so its right edge stays inside the container (left-aligned to the trigger, or clamp with JS), check 1280 and 1440.
2. **"More" panel (lg, below xl):** same fix — 2 columns for the industries part; `overscroll-contain`.
3. **Scroll fix everywhere:** add `data-lenis-prevent` to every element that scrolls inside a fixed/absolute layer (both dropdown lists, MobileMenu panel, any modal). Wheel over the list scrolls the list; at its end the page must NOT scroll (overscroll-contain).
4. Keyboard: arrow/Tab order stays row by row; Esc closes; focus ring visible. Check light + dark. Report commit + Actions run.

## PHASE 16 — Hero "Assemble" (approved by Pavan, 4 Dec 2026)
Source of truth: `docs/prototypes/hero-assemble-v2.html` (open it in a browser; default = full-width mode). Port its behaviour, timings, physics constants, shape data and copy EXACTLY into the Astro site. The prototype's mode switch, its fake nav and its fonts are NOT shipped. Commit `Phase 16: hero assemble`.

### 16.1 What the hero becomes (full width, 12 columns, centred)
- Keep: the section wrapper, blueprint grid + glow background, `Start a project` + `See our work` buttons, subline, sr-only full headline, the "intro once per session" rule for the text reveal.
- Headline = 2 lines on ≥1024: "We design & build **{word}**" / "people enjoy using." — `{word}` cycles `websites → apps → portals` and is DRIVEN BY THE STAGE (stage enters a shape → word swaps with the prototype's fade/blur, 260ms). Set `home.hero.rotateWords = ['websites','apps','portals']`; drop CRMs/brands from the rotation (they stay in the subline). Remove the independent GSAP word timer. 768–1023 and mobile: same text, natural wrap (prototype mobile rules).
- Remove from the hero: NEW badge, the "enjoy" hand-drawn mark, the mono meta row, `HeroShapes` floating shapes, `HeroBuildFrame` + `hero-build.ts` (and their `motion/index.ts` entry). Delete the files if nothing else imports them (`hero-shapes.ts`, `HeroVisual.astro` too if unused). The SchoolDesk badge link moves nowhere — the portal screen is now the SchoolDesk pitch.

### 16.2 Stage
- New `src/components/home/HeroAssemble.astro` + `src/scripts/motion/hero-assemble.ts` (vanilla TS, canvas 2D, NO new dependencies, no GSAP inside the loop) + `src/data/hero-assemble.ts` (the 3 shapes: `word`, `box`, `items[]` with `r`, `d`, `w`, `acc`, `k`, `sat`, `html` content as structured fields, chart points `C`).
- Overlay screens are rendered by Astro at build time from the data (real HTML, `aria-hidden="true"`), positioned with inline `left/top/width/height` %. JS only samples dot targets and toggles `.show`. Satellite cards render only on ≥900px.
- Stage: full container width, `aspect-ratio: 5/2` on ≥900, `1/1` below; `container-type: size`; all inner type sizes in `cqh` exactly as in the prototype (mobile: multiply the inner type scale by 1.25 — prototype text is too small on phones).
- Dots: N = 460 (≥700px wide) / 260 (smaller); spring k 0.02–0.046, damping 0.84, pointer repel radius 90px; 7% ambient dots; accent dots on accent items. Timings: form 1500ms → show 3800ms → leave 450ms, loop. Ink/accent colours read from tokens; re-read on theme change.
- Tabs under the stage ("Website · Parent app · Office portal") with progress bars, `role="tablist"`, click jumps to that shape. Under the tabs, small muted caption: "Sample screens for a fictional preschool."
- **All stage content is fictional sample data** (Sunrise Preschool, names, ₹ amounts, counts). Do not replace any of it with real client data or real metrics (Facts rule). `SchoolDesk` in the portal sidebar stays (our product).

### 16.3 Fold, performance, accessibility (hard requirements)
- At 1440×900 the headline, buttons and the WHOLE stage are visible without scrolling. At 1280×720 (and any `min-width:900px and max-height:800px`): h1 max 52px, tighter gaps, stage `aspect-ratio: 3/1` — whole stage still visible. Screenshot both in the report.
- No CLS: stage box reserved by aspect-ratio before JS. Start the dot loop after `requestIdleCallback` (fallback 300ms) AND fonts ready; first paint shows the website screen statically (so LCP is the h1, never the canvas).
- Pause the loop when the stage is off-screen (IntersectionObserver) or tab hidden; DPR capped at 2; no per-frame allocations.
- `prefers-reduced-motion`: no canvas loop, no word swap; show the website screen static with word = "websites" (same as the static first paint); tabs still switch screens and the word instantly.
- Stage has `role="img"`-style `aria-label` ("Animated preview: one fictional preschool shown as a website, a parent app and an office portal"); overlays `aria-hidden`; tabs keyboard-usable with visible focus.
- Lighthouse mobile on staging: Performance ≥ 95, A11y 100 (today 96/100/100/100). Report the numbers.

### 16.4 Check + report
Light + dark, 1440×900, 1280×720, 1024, 390. Report: commit, Actions run, Lighthouse scores, the two fold screenshots' result, list of deleted files.

### 15.6 — Inner-page heading size (Pavan, 4 Dec 2026)
Measured on staging at 1440×900: `/industries/education/` h1 = 115px, 8 lines, 875px tall (fills the whole screen); `/industries/` h1 = 115px. Cause: `--text-display-xl` (clamp(3rem, 8vw, 8rem)) is used for every inner-page h1 via `PageHero.astro`, `education.astro`, `services/[slug].astro`, `work/[slug].astro`, `404.astro`. Commit `Phase 15.6: page title scale`.
1. New token in `src/styles/tokens.css`: `--text-page-title: clamp(2.5rem, 4.2vw, 4rem);` (40→64px). `--text-display-xl` stays ONLY for the home hero (Phase 16 owns it).
2. Replace `md:text-[length:var(--text-display-xl)]` / `text-display-xl` with `--text-page-title` in PageHero, industries/education, services/[slug], work/[slug], 404. Any h1 longer than 40 characters additionally gets `max-width: 22ch` and `text-wrap: balance`.
3. Targets at 1440×900: every inner-page h1 ≤ 3 lines, and on two-column heroes (education) the h1 + intro + buttons + the right visual all fit above the fold. At 390: h1 ≤ 5 lines, no word broken.
4. Check all inner pages (industries, education, services ×4, work index + 2 case studies, about, blog index + 1 post, contact, start-a-project, 404) at 1440 / 1024 / 390. Report a table: page → h1 font-size px → lines at 1440. Report commit + Actions run.

### 16.2 — Hero assemble: restore prototype speed (Claude review of 16.1, 4 Dec 2026)
Bug from `22e82af` ("cap ~30fps — keeps TBT down without changing physics feel"): the physics is stepped once per DRAWN frame, so a 30fps draw cap runs the spring, damping, `dotA` fade and repel at HALF speed. Result on staging: at 1500ms the dots are still scattered when the screen fades in, and dots still sit on the UI during "show" (fade too slow). The feel no longer matches `docs/prototypes/hero-assemble-v2.html`. Commit `Phase 16.2: fixed-timestep physics`.
1. **Fixed timestep:** keep a time accumulator; run the physics + `dotA` lerp in fixed 16.667ms steps (max 4 steps per rAF, drop the rest after a long pause/tab return), independent of the draw rate. Phase timers (`form/show/leave`) stay wall-clock as now.
2. **Draw rate:** 60fps on desktop (`pointer:fine` and `innerWidth ≥ 700`); 30fps draw cap only on touch / `innerWidth < 700` / `navigator.hardwareConcurrency <= 4`. Lighthouse mobile must stay ≥ 95 (it measures the mobile path, which keeps the cap).
3. **Dot shape:** circles (arc) on desktop like the prototype; the cheaper square dots only on the capped mobile path.
4. **Verify against the prototype side by side** (same window size 1440×900, foreground tab): at 1.5s after the loop starts the website outline is formed; at show the dots are invisible within ~0.5s; the website shows 3 cards (Programs, Branches, Admissions) + 2 satellites; the loop period is ~5.75s per shape. Record a 20s screen capture of each (staging vs prototype) and attach both GIF/MP4 paths in the report. Report commit + Actions run + Lighthouse mobile.

### 15.7 — Theme toggle invisible in dark mode + wrong favicon (Pavan + Claude, 4 Dec 2026)
Commit `Phase 15.7: theme toggle + favicon`.
1. **Bug:** in dark mode the theme button is empty. `ThemeToggle.astro` hides the sun (`display:none`) and tries to show the moon with `display:block`, but the moon `<svg>` also has the `hidden` attribute, and Tailwind v4 preflight forces `[hidden]{display:none !important}` — so neither icon shows. Fix: remove the `hidden` attribute from the moon svg; visibility is driven only by the `html[data-theme]` CSS rules. Also check the same pattern anywhere else (`grep -rn " hidden$\| hidden " src/components | grep svg`). The button must show sun in light, moon in dark, in the header AND the mobile menu; icon colour `currentColor` = `--color-ink` (light text in dark mode). Update `aria-label` to "Switch to dark mode" / "Switch to light mode" and `aria-pressed` on toggle.
2. **Favicon:** `public/favicon.svg` is still Astro's default rocket logo. Temporary fix until the new logo is approved: a 128×128 SVG — rounded square (rx 28) filled `#ff5a1f` with the letters "gr" in `#0e0e10`, Bricolage Grotesque 600 converted to paths (no font dependency); plus a dark-mode version via `prefers-color-scheme` that keeps the same orange tile. Regenerate `favicon.ico` (32×32) and add `apple-touch-icon.png` (180×180) from it. Check the tab icon in light + dark browser themes.
Report commit + Actions run.

### 15.8 — New logo + contact intro alignment (Pavan approved, 4 Dec 2026)
Logo = Pavan's wordmark "GR DESIGNING" in site colours (Claude's canvas, board D row 2/3): **"GR" Montserrat Bold 700 in `--color-accent` (#ff5a1f)**, a space, **"DESIGNING" Montserrat Light 300 in `--color-ink`** (so it turns light in dark mode). Tagline "DESIGN & DEVELOPMENT" (Montserrat 500, uppercase, letter-spacing 0.5em, `--color-muted`) — footer and OG image only, never in the header. NO gradient anywhere. Commit `Phase 15.8: new logo`.
1. **Outlined SVG, no runtime font.** Add `scripts/build-logo.mjs` (devDependencies only: `opentype.js` + `@fontsource/montserrat`, read the `.woff` files) that converts the text to paths and writes: `src/assets/brand/logo.svg` (wordmark; "GR" paths `fill="var(--color-accent, #ff5a1f)"`, "DESIGNING" paths `fill="currentColor"`), `src/assets/brand/logo-tagline.svg` (wordmark + tagline line, centred), `public/favicon.svg` ("GR" bold, `#ff5a1f`, on a `#0e0e10` rounded tile rx 28 — replaces 15.7's temporary "gr" tile), `public/favicon.ico` (32), `public/apple-touch-icon.png` (180). Commit the outputs; the site ships no Montserrat font file.
2. **`src/components/Logo.astro`** renders the inline SVG (so `currentColor` + token work in both themes) inside the home link, `aria-label="GR Designing — home"`, height 22px ≥1024, 18px below; remove the old orange dot + text brand in Header and MobileMenu. Footer: replace the big "GR Designing" wordmark (the one with the faint outlined "designing") with `logo-tagline.svg` at the same width. Keep link/focus styles.
3. **OG image:** regenerate `public/og-default.jpg` (1200×630) — paper background, centred `logo-tagline`, nothing else.
4. **Contact intro not centred:** `src/pages/contact.astro` passes its intro `<p>` through PageHero's slot with `max-w-2xl` but no `mx-auto`, so at 1440 it sits left (x 163–835 while the h1 is centred). Use PageHero's `intro` prop instead of the slot. Then grep every page that passes text through PageHero's `<slot />` and do the same (or add `mx-auto text-center`), so every inner-page hero is centred.
5. Check header/footer/favicon in light + dark at 1440 / 390; tab icon in light + dark browser UI. Report commit + Actions run + screenshot paths.

### 15.9 — Hero clean-up: caption + scroll hint (Pavan, 4 Dec 2026)
Commit `Phase 15.9: hero clean-up`.
1. Remove the caption `<p class="ha-note">Sample screens for a fictional preschool.</p>` from `HeroAssemble.astro` and its CSS. Because the caption is gone, the stage must not look like a real client: in `src/data/hero-assemble.ts` change the browser URL `sunrisepreschool.in` → `yourschool.in`. Everything else in the stage stays fictional sample data (Facts rule) — no real client names, no real numbers.
2. Remove the "Scroll" hint from `HomeHero.astro`: the `[data-scroll-hint]` markup, its CSS (incl. `@keyframes scroll-hint`) and any script that targets `data-scroll-hint` / `data-scroll-hint-line`.
3. Re-check the fold at 1440×900 and 1280×720 (the freed space may let the tabs sit fully above the fold at 720 — report it). Report commit + Actions run.

### 15.10 — Hero: replace text tabs with 3 progress bars (Pavan, 4 Dec 2026)
The labels "Website · Parent app · Office portal" repeat the headline word (websites / apps / portals). Commit `Phase 15.10: hero progress bars`.
1. In `HeroAssemble.astro` remove the visible tab labels. Keep the tablist behaviour with 3 slim bars only: centred under the stage, each 40px wide × 3px (track `--color-line`, fill `--color-accent`, same progress timing as today), 12px gap, hit area 44×24px per bar (padding), `aria-label` "Show website" / "Show app" / "Show portal", `aria-selected`, visible focus ring. Click = jump to that shape (as today).
2. Reduced motion: bars stay as the way to switch screens (no progress fill animation).
3. Re-check the fold at 1280×720 — the bars must now sit above the fold. Report commit + Actions run.

## PHASE 17 — Production build pipeline (Claude, 7 Dec 2026)
Rule: production is NEVER the `deploy-staging` branch (it has drafts, [CONFIRM] markers, `noindex` and robots `Disallow: /` — serving it on grdesigning.com would de-index the site) and NEVER `main` (source code, no built files). Production gets its own built branch. Commit `Phase 17: production pipeline`.
1. New workflow `.github/workflows/deploy-production.yml`: trigger = manual `workflow_dispatch` only (no auto-deploy on push) + optional push of a tag `v*`. Steps: `npm ci` → `npm run build:prod` with `PUBLIC_SITE_ENV=production`, `PUBLIC_INCLUDE_DRAFTS=false`, `PUBLIC_SHOW_DRAFT_MARKERS=false`, `PUBLIC_FORM_ENDPOINT=/api/enquiry.php` → the placeholder guard must pass (fail the job otherwise) → publish `dist/` to branch `deploy-production` (same action as staging, commit message `production build <sha>`).
2. Production checks inside the job (fail on any): `dist/robots.txt` allows crawling and lists the sitemap with `https://grdesigning.com`; no `noindex` meta in any HTML; canonical/OG URLs use `https://grdesigning.com`; no `gr.iampavan.com` string anywhere in `dist/`; no draft work pages in `dist/work/`.
3. `public/api/enquiry.php` production branch: To `info@grdesigning.com`, CC `pavan.webdesigns@gmail.com`, From = `[CONFIRM A11]` — read From/To from a config file outside `public_html` or env, not hard-coded; if A11 is still open the guard must fail the production job (do NOT invent an address).
4. Do NOT point any domain or hosting at `deploy-production` — Pavan does that by hand after launch blockers are cleared. Run the workflow once manually and report: Actions run, guard output, list of files in `deploy-production`, the item-2 check results.

## PHASE 18 — Analytics on, old URLs redirected, www → non-www (Claude, 9 Dec 2026)
Facts from GSC/GA4 (Grok, 9 Dec): Domain property `sc-domain:grdesigning.com` verified; sitemap read OK (20 URLs). Old URLs Google knows: `/services.html` (still indexed, now 404), `/contact.html` (404). Also seen: `/about.html`, `/portfolio.html`, `/index.html`. GA4 property 368615298 already exists ("GRD Website 2016 - GA4"); its Measurement ID must be read by Pavan from GA4 Admin → Data streams (never hard-code a guessed ID). Since 7 Dec the live site sends NO analytics (the tag needs `PUBLIC_GA4_ID`, which production does not set). Commit `Phase 18: analytics + redirects`.
1. **GA4 on production only:** in `.github/workflows/deploy-production.yml` build env add `PUBLIC_GA4_ID: ${{ vars.PUBLIC_GA4_ID }}` (a repo *Variable*, not a secret — the ID is public in the page). Staging stays without GA (`analytics.ts` already no-ops on staging). If the variable is empty the production job must print a warning (not fail).
2. **Contact events:** `contact-form.ts` already fires `generate_lead` (method endpoint/whatsapp). Verify it fires once per successful submit only (not on validation errors), and add `track('click_whatsapp')` on the floating WhatsApp button and `track('click_call')` on tel: links. Document the events in `docs/ANALYTICS.md`.
3. **301 redirects** in `public/.htaccess`, placed right after the HTTPS rule and before the trailing-slash rule:
   `/index.html` → `/` · `/services.html` → `/services/` · `/contact.html` → `/contact/` · `/about.html` → `/about/` · `/portfolio.html` → `/work/` · also `/index.php` → `/`. Exact-match rules (`^services\.html$`), 301, case-insensitive. Do not redirect `/404.html`.
4. **www → non-www:** 301 any `www.grdesigning.com` request to `https://grdesigning.com` + same path, in one hop (combine with the HTTPS rule so http://www → https://non-www is a single 301).
5. **Image size bug** (from the 7 Dec production log): some case-study PNGs grow after optimisation (716 kB → up to 6.9 MB). In the image pipeline, output WebP (quality ~80) for every raster screenshot; never emit a file larger than its source; fail the build if any `dist/_astro` image > 600 kB and list them.
6. Check on staging: redirects (curl -I each old URL), www rule can only be tested on production — add it to the production checks script as a note. Report commit, Actions run, the curl results, and the largest 5 images in `dist/` with sizes.

### 19.1 — Remove "Acme Co" from the header mini-visual (Claude audit, 12 Dec 2026)
Live audit of all 20 production pages: every page shows the text "Leads 128 · Open 24 · Won 9 · New lead · Won · Acme Co · Deal closed" from the Services dropdown CRM mini-visual. "Acme Co" is a placeholder company name and reads fake on a real agency site. Replace it with clearly generic sample labels that name no company: "New enquiry · Website" / "Proposal sent" / "Project won". Keep the numbers as obviously illustrative (no "clients", "revenue" or real-sounding claims). Grep the whole repo for "Acme" and remove every occurrence. Commit `Phase 19.1: remove Acme placeholder`.

## PHASE 20 — Product concepts: HR Portal, ATS, Talent Matcher, Restaurant POS (Pavan, 12 Dec 2026)
Screens are ready in `docs/incoming/{hr-portal,ats,matcher,restaurant}/` (20 PNGs, already cleaned by Claude: no Webmobilez / Yantra / O'Luna names, no tool watermark). Commit `Phase 20: product concepts`. Ship target: production TODAY, so keep scope tight.

### Facts & honesty rules (hard — Facts rule in AGENTS.md applies)
- HR Portal, ATS, Talent Matcher were designed and front-end developed by **Pavan at Webmobilez**. Display permission is granted; **no code, no raw design files and no links to Webmobilez systems** go into this repo or the site.
- All 4 are shown as **concepts**, never as GR client projects. No client names, no outcomes, no numbers, no testimonials. The sample data inside the screenshots is fictional — say so in one small line on each page.
- Design was AI-assisted (UX Pilot) — the credit line must say "AI-assisted".
- Restaurant POS: anonymised version of the old `oluna-restaurant-pos` entry. After this phase the strings "O'Luna", "O'Sole", "OLuna", "Osole" must not appear anywhere in `src/` or `dist/` (grep both, case-insensitive). The old `src/assets/work/oluna-restaurant-pos/` images contain the brand → stop using them (delete the folder if nothing else imports it).

### 1. Schema (`src/content.config.ts`)
- `type`: add `'concept'` → `z.enum(['client', 'product', 'concept'])`.
- New optional field `credit: z.string()` — one line shown under the title on cards and case pages.
- Concepts count as publishable (`permissionConfirmed: true`), but must NEVER appear in: home "Selected work", client-logo marquee, industries "N projects" counts, or any "projects delivered" stat.

### 2. Assets
Copy each folder to `src/assets/work/<slug>/` (keep file names). Render through the existing WebP pipeline (≤ 600 kB guard). `restaurant-01-floor-view.png` is a tall page (1024×2686): use it only in the gallery, with a fixed-height frame and `object-position: top`; never as a cover.

### 3. Four work entries (`src/content/work/`)
| slug | title | type | status | industry | services | cover | credit |
|---|---|---|---|---|---|---|---|
| `hr-portal` | HR Portal | concept | concept | HR & recruitment | ui-ux, apps | hr-portal-02-dashboard | Product design (AI-assisted) & front-end development by Pavan at Webmobilez |
| `ats-enterprise` | ATS — Applicant Tracking System | concept | concept | HR & recruitment | ui-ux, apps | ats-02-analytics-overview | same as above |
| `talent-matcher` | Talent Matcher — JD to résumé matching | concept | concept | HR & recruitment | ui-ux, apps | matcher-02-analysis-report | same as above |
| `restaurant-pos` | Restaurant POS, Kitchen Display & Admin | concept | concept | Restaurants | ui-ux, apps | restaurant-06-admin-overview | Product concept — design (AI-assisted) & front-end development by our team |
Rename `oluna-restaurant-pos.md` → `restaurant-pos.md` (it was never in production, no redirect needed). Remove every [CONFIRM] from it.

**Summaries (use exactly):**
- HR Portal: "An employee self-service portal: shifts and attendance, leave requests with live balance, payslips, holidays and expense claims — on one dashboard."
- ATS: "Recruitment workspace for hiring teams: pipeline analytics, recruiter performance, activity logs and an internal training library."
- Talent Matcher: "Upload a job description and a batch of résumés; the tool scores each candidate against the JD and shows matched skills, partial matches and gaps with evidence from the résumé."
- Restaurant POS: "Three connected apps for one restaurant group: floor and ordering for service staff, a kitchen display for each station, and an owner dashboard for sales across branches."

Each case page: summary, a "What's inside" list (3–5 bullets taken ONLY from what the screenshots show), the gallery in file order, the credit line, and the small line "Screens use sample data."

### 4. Where they show
- `/work/`: a separate section **"Product concepts"** below client work, with a "Concept" badge on each card. Filter chip "Concepts".
- Services → Apps, Portals & CRM and UI/UX: include them in related work, with the Concept badge, AFTER real client/product work.
- Industries: add "HR & recruitment" to the **Business & corporate** group regex (`hr|recruit`); restaurants already map. Concepts are excluded from the group project counts (rule above) but may appear in a card's "Our work" row with the Concept badge.

### 5. Checks
`npm run build` + `npm run build:prod` pass; image guard passes; grep for O'Luna/O'Sole/Webmobilez/Yantra/uxpilot in `src/` and `dist/` returns nothing; home Selected work unchanged; industries counts unchanged in production. Check /work/ and the 4 case pages at 1440 and 390, light + dark. Report commit, Actions run, the grep output, and the page URLs.

### 21 — Show client websites in production (Pavan decision, 12 Dec 2026)
Pavan decided the client websites should be visible in production. Commit `Phase 21: client websites live`. Run AFTER Phase 20, in the same session.
1. Set `permissionConfirmed: true` for: `little-daffodils`, `little-intellects`, `fk-healthcare`, `saanvi-group`, `amma-devi-foundation`, `lorven-realty`, `digital-strategiez`, `atla-imports-exports`, `peerlearnz`, `vedas-rapsh-tech`.
2. **Remove every `[CONFIRM …]` from these 10 files** (production guard fails otherwise). Do NOT invent replacements:
   - `role`: "Website design & development" (Pavan built these).
   - `year`: if the value is only a guess marked [CONFIRM], delete the `year` field (and make the card/case page render nicely without a year).
   - summary: keep only the plain description sentence; delete the bracketed notes. `digital-strategiez`: keep "Marketing site for a digital agency in Troy, Michigan."
   - Delete any "challenge"/"approach" text that is only a placeholder.
3. **Real covers:** every one of these has screenshots in `src/assets/work/<slug>/` (`desktop-1440-fold.webp`, `mobile-390-fold.webp`, full pages). Set `cover` to `desktop-1440-fold.webp` and `gallery` to [desktop-1440-full, mobile-390-full] — no `placeholder-work-*.png` may remain on any of the 10. Industries cards must now show these thumbnails.
4. **Little Daffodils:** `liveUrl` → `https://www.littledaffodilspreschool.com` (it still points to school.iampavan.com — a staging URL must never appear in production). Re-capture its screenshots from the live .com site with `scripts/screenshots.mjs` (the current ones are from staging).
5. Archive tier stays as is (archive cards link to `liveUrl` when present, else to the case page). Industries counts now include these projects — check that no card says "Ask for examples" any more where a project exists.
6. Checks: `build:prod` guard passes; grep `dist/` for `school.iampavan.com` and `CONFIRM` → nothing; /work/ in production build lists the 10 + 4 products + 4 concepts. Report commit, Actions run, and the production-build /work/ list.

---

## PHASE 22 — Deploy by FTP from GitHub Actions; "green" must mean "live" (Claude, 13 Dec 2026)

**Why:** Hostinger's GitHub app is shared by two Hostinger accounts (staging = Pavan's, production = Kiraann's). It got suspended and staging has not pulled since 4 Dec, even though `deploy-staging` has every build up to 20a9a0f. Production "Deploy production" went green while Hostinger may not have pulled. We stop depending on Hostinger pulling. GitHub Actions uploads `dist/` straight to each site over FTP, then proves the new build is live.

**Do not change:** the build steps, env vars, guards (`check-images`, `check-production`, `check-placeholders`), triggers, or the `deploy-staging` / `deploy-production` branch publishing (keep them: they are our history and rollback copy).

### 1. Version stamp
- At build time write `dist/version.json`: `{ "sha": "<GITHUB_SHA or git rev-parse HEAD>", "env": "staging|production", "builtAt": "<ISO time>" }`. Small Astro integration or a post-build script; it must run for both `build` and `build:prod`.
- Staging only: tiny footer line `build <short sha> · <date>` (muted, small). Production: no visible stamp.
- `version.json` must pass `check-placeholders`.

### 2. FTP upload step (both workflows), after "Publish dist to deploy-*"
- Use `SamKirkland/FTP-Deploy-Action@v4.3.5` (pin this exact tag).
- Each job gets `environment: staging` / `environment: production` (GitHub Environments). Secrets per environment, same names in both:
  - `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD` (required)
  - `FTP_SERVER_DIR` (optional, default `./`. The FTP account is rooted at the site's public_html, so `./` is correct.)
  - `FTP_PROTOCOL` (optional, default `ftps`; allow `ftp` only if ftps fails on Hostinger. Report which one worked.)
- `local-dir: ./dist/`, `server-dir: ${FTP_SERVER_DIR}` (must end with `/`).
- `exclude`: `**/.git*`, `**/.git*/**`, `**/node_modules/**`.
- **Never** use `dangerous-clean-slate`. The server holds files that are not in dist and must survive: `api/rate-limit/**`, `.well-known/**`, any `google*.html` verification file, `enquiry-mail.php` (outside public_html anyway).
- Fail fast with a clear message if `FTP_SERVER`/`FTP_USERNAME`/`FTP_PASSWORD` are missing. Production must fail; staging may warn and skip.
- Never echo secrets; no `set -x` near them.

### 2b. Wrong-server guard (before the FTP step, both workflows)
Abort the job (red, no upload) unless `vars.SITE_URL` is exactly `https://gr.iampavan.com` in the staging job and exactly `https://grdesigning.com` in the production job. This stops a production build from being uploaded with staging FTP details (or the reverse) if secrets were saved at repo level instead of inside the environment.

### 3. Hide the sync state file
FTP-Deploy-Action writes `.ftp-deploy-sync-state.json` in the web root (a list of every file + hash). Add to `public/.htaccess`: deny access to `.ftp-deploy-sync-state.json` (403). Keep every existing rule unchanged.

### 4. Prove it is live (both workflows, last step)
- `SITE_URL` as an environment variable (not secret): staging `https://gr.iampavan.com`, production `https://grdesigning.com`.
- Fetch `${SITE_URL}/version.json?cb=<timestamp>` with `Cache-Control: no-cache`, up to 6 tries, 10 s apart. Pass only if `sha` == this run's sha.
- Production extra smoke: `/`, `/work/`, `/contact/` return 200; home HTML has no `noindex`; `/.ftp-deploy-sync-state.json` returns 403.
- If any check fails → the job fails (red). Green = the new build is on the live server.

### 5. Remove Hostinger webhook step
Delete the "Trigger Hostinger deploy webhook" step from `deploy-staging.yml`. Leave the `HOSTINGER_WEBHOOK_URL` secret alone (Pavan deletes it later).

### 6. Rollback
`deploy-production.yml` workflow_dispatch gets an optional input `ref` (default `main`). Checkout uses it. Document in `docs/DEPLOY.md`: "to roll back, run Deploy production with ref = the last good commit".

### 7. Stale files after the first run
The servers still hold old builds (staging from 4 Dec, production from 9 Dec). FTP-Deploy-Action does not delete files it did not upload, so old pages (e.g. staging `/work/oluna-restaurant-pos/`) would stay live with old content.
- Write `scripts/stale-files.mjs`: list paths that are in the old build but not in the new `dist/`. Old build = the `deploy-staging` commit from 4 Dec (`ae2c992` or the last one dated 4 Dec) for staging; the `deploy-production` commit from 9 Dec for production. Skip `api/rate-limit/**` and `.well-known/**`.
- **Do not delete anything on the servers.** Put the two lists in your report. Pavan deletes them in File Manager.

### 8. docs/DEPLOY.md
One page: how staging deploys (push to main), how production deploys (Actions → Deploy production → Run), the secrets list per environment (names only), version.json check, rollback, and "Hostinger Git is NOT used any more".

### Checks / report
- Do not run Deploy production yourself. Push to main (staging runs on its own).
- Staging run must end green with the version check passing. If it fails because secrets are missing, report that and stop. Pavan adds them.
- Report: commit, staging Actions run URL, protocol used (ftps/ftp), staging `version.json` content, the two stale-file lists.

---

## PHASE 23 — "Start a project" popup fits the screen on desktop (Claude, 22 Dec 2026)

**Problem (measured on gr.iampavan.com at 1440×900):** `.project-enquiry-modal__dialog` is 512px wide with `max-height: 640px`, but its content is 882px tall, so the popup scrolls inside while most of the screen is empty. Title is 50px. All 7 fields sit in one column. On desktop the whole form must be visible without scrolling. On mobile, scrolling inside is fine.

Files: `src/components/ProjectEnquiryModal.astro`, `src/scripts/project-enquiry-modal.ts` (and its styles).

### Desktop (viewport width ≥ 768px)
1. Width: `min(760px, 100vw - 48px)`. Max height: `calc(100dvh - 48px)` — never a fixed px value.
2. Form grid, 2 columns, 16px column gap, 16px row gap:
   - Row 1: Name | Phone
   - Row 2: Email (spans both columns)
   - Row 3: Service | Industry
   - Row 4: Message (spans both, `rows="3"`, `resize: vertical`)
   - Row 5 (footer): short note on the left ("We reply within one working day" or the existing note), Send button on the right.
3. Title inside the popup: 32–36px (use the existing heading token, not a new size). Eyebrow + title + one-line intro together ≤ ~110px tall.
4. The "Indian mobile with +91" helper stays, small, directly under Phone, no extra margin below it.
5. Inner scroll only as a fallback: the dialog keeps `overflow-y: auto`, but at viewport heights ≥ 700px the content must fit (`scrollHeight <= clientHeight`).
6. Validation error messages must not break the fit at 1440×900 (show them inline, small; allow the fallback scroll only on shorter screens).

### Mobile (< 768px)
Keep the current single-column layout. Scrolling inside the popup is allowed. Add `data-lenis-prevent` on the scrolling element if it is not already there, so the page behind does not scroll.

### Do not change
Honeypot field (`Website`, off-screen) stays hidden and unchanged. Validation rules, submit endpoint, `generate_lead` GA event, focus trap, Esc to close, focus on Name when opened, the success state, dark mode. The full `/start-a-project/` page form is out of scope.

### Checks / report
- Playwright: open the popup at 1440×900, 1280×800, 1366×700 and 390×844, light and dark. For the three desktop sizes assert `dialog.scrollHeight <= dialog.clientHeight` and that the Send button is inside the viewport. Also open it, submit empty (errors showing) at 1440×900 and check the same.
- Screenshots to `docs/review/phase-23/`.
- Branch: do this on the current `feedback-dec15` branch (it is what staging shows). Push so staging deploys. Do NOT run Deploy production.
- Report: commit, staging run URL, the four measured `scrollHeight/clientHeight` pairs.

---

## PHASE 24 — Add Hakshala to the team; 3 + 2 team layout (Pavan, 22 Dec 2026)

**Avatar is ready:** `src/assets/team/hakshala.webp` (800×1000, 4:5, illustrated, same style and framing as the other four; Claude cropped it from Pavan's image). Do not regenerate or re-crop it.

### 1. Data — `src/data/about.ts`, `team` array, add as the 5th entry
```ts
{
	name: 'Hakshala',
	slug: 'hakshala',
	role: 'Business Analytics & Outreach',
	/** No description line — same as Priyanka. */
	bio: '',
	initials: 'H',
},
```
Order stays: Kiraann, Pavan, Bhanu, Priyanka, Hakshala.

### 2. Avatar — `src/components/about/TeamMemberCard.astro`
Import `hakshala.webp` and add `hakshala: hakshalaAvatar` to the `avatars` map. Alt text comes from the existing pattern.

### 3. Layout — `src/pages/about.astro`, the team grid
Desktop (lg and up): **3 cards in row 1, 2 cards in row 2, row 2 centred under row 1**, all five cards the same width.
- Use a 6-column grid; every card `lg:col-span-2`; the 4th card `lg:col-start-2` (so cards 4 and 5 sit in columns 2–5).
- Keep the cards about the size they are now: cap the grid at about `max-w-[1000px] mx-auto` on lg, so three across don't become huge.
- Tablet/mobile (2 columns, current): rows of 2, and the last (5th) card centred at the same width as the others, not stretched full width.
- Equal card heights per row stay as now (name/role baseline aligned, empty bio slot OK).

### Do not change
Other team cards, card component styling, hover/reduced-motion behaviour, dark mode, section header/index.

### Checks / report
- Screenshots of /about/ team section at 1440, 1024, 768 and 390 wide, light and dark → `docs/review/phase-24/`.
- At 1440: row 1 = Kiraann, Pavan, Bhanu; row 2 = Priyanka, Hakshala centred; all five image boxes the same width (report the five widths).
- Image guard passes (no file in `dist/_astro` over 600 kB).
- Branch: `feedback-dec15`. Push so staging deploys. Do NOT run Deploy production.

---

## PHASE 22.1 — Version check must prove THIS run uploaded (Claude, 22 Dec 2026)

**Why:** On 22 Dec a staging run went green although FTP uploaded into the wrong folder (`iampavan.com/public_html/public_html/gr/`). The live `version.json` had the same commit sha from an earlier Hostinger Git pull, so the sha check passed. Re-runs of the same commit can never be verified by sha alone.

1. `version.json` gets two more fields: `"runId": "<GITHUB_RUN_ID>-<GITHUB_RUN_ATTEMPT>"` and keep `builtAt`. Local builds may write `"runId": "local"`.
2. The "Prove it is live" step (both workflows) passes only if the live `runId` equals this run's `GITHUB_RUN_ID-GITHUB_RUN_ATTEMPT`. Keep the sha check too.
3. On failure print the live `version.json` and a hint: "FTP uploaded somewhere else — check the FTP account directory and that FTP_SERVER_DIR is unset."
4. Add a preflight after FTP login, before upload (both workflows): list the server-dir; fail if it contains a folder named `public_html` or `domains` (means the FTP root is one level too high), or if it has no `index.html` AND no `.htaccess` (means an empty/new folder) — unless the workflow was started with input `first_deploy: true`.
5. Update `docs/DEPLOY.md` with these two rules.

Branch: `feedback-dec15`. Push; do not run Deploy production. Report the staging run URL and the live `version.json`.
