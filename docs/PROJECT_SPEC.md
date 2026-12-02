# GR Designing — Website Rebuild Spec (v0.1, 2 Dec 2026)

Status legend: ✅ decided · 🟡 provisional (build with it, may change) · ⛔ blocked on Kiran

---

## 0. Decisions

| # | Decision | Status |
|---|---|---|
| D1 | Custom build, no purchased template | ✅ |
| D2 | Astro static + Tailwind v4 + GSAP + Lenis | ✅ |
| D3 | Positioning (updated 2 Dec 2026): "Design & development studio — we design AND build websites, apps, portals and CRMs" (design-led development, not a generic IT shop) | 🟡 confirm with Kiran |
| D4 | Drop non-design services (firm/ISO/TM registration, bulk SMS, domain/hosting as a headline service) | 🟡 confirm with Kiran |
| D5 | Founding year shown on site | ⛔ (old site says 2010–11; we say "12 years") |
| D6 | Visual identity (logo, colours, fonts) | 🟡 provisional tokens below; Kiran's Figma replaces them |
| D7 | Hosting: STAGING/demo on Pavan's Hostinger subdomain (GitHub Actions → `deploy-staging` branch → Hostinger Git). PRODUCTION grdesigning.com is managed by Kiran (not our Hostinger) — decide later with Kiran: (a) Kiran gives hosting access and we deploy the same static build there, or (b) Kiran points grdesigning.com DNS to our Hostinger. Either way: KEEP existing MX/email DNS records (info@grdesigning.com must not break) and add the old-URL 301 redirects | 🟡 staging decided; production with Kiran |
| D8 | Enquiry form backend (PHP mailer on Hostinger vs Web3Forms) | follows D7 |
| D9 | Real projects, logos, testimonials, numbers | ⛔ see `docs/CONTENT_FROM_KIRAN.md` |
| D10 | Design concept "Calm canvas, bold voice" (§0.1) | ✅ |
| D12 | No stock/AI images; all decorative visuals are code-built animations (§7.2). Real work screenshots + one team photo later | ✅ |
| D13 | Portfolio = team's own real projects (client + own products), honest labels, permission + quality gate; plan in `docs/CASE_STUDIES.md` | ✅ |
| D14 | Hero v2 (2 Dec 2026): centred hero + "The Build" animation — a large browser frame under the headline that builds a website live (Wireframe → Design → Build → Launch). Replaces the 3D video plan (D11 Stage A/B on hold). Header v2: floating pill nav with Services mega-menu. Reference structure only (centred hero, badge pill, product frame) — NOT its purple SaaS styling; our tokens stay | ✅ |
| D15 | Project presentation = "Project Showcase": device frame (real screenshot or code-built UI) + floating code-built feature cards that EXPLAIN real features, with hotspot lines into the screenshot; animated. Replaces plain screenshots/covers on Home, Work and case study heroes (§7.3) | ✅ |
| D11 | 2D everywhere (SVG+GSAP, few Lottie); 3D hero Stage A video at launch, Stage B Three.js after launch (§7.1) | ✅ (3D look needs Kiran approval) |

---

## 0.1 Design concept — "Calm canvas, bold voice" ✅ (2 Dec 2026)

Basis: Behance "Design Trends 2026" (Milo Studio), Mud "Top 10 web design & development trends", Wix "Web design trends".

Use:
1. **Neo-minimalism + micro-maximalism** — calm, airy layouts (warm off-white canvas, close to Pantone 2026 "Cloud Dancer"); ONE strong element per section (giant headline, one hero image, or one accent colour moment).
2. **Exaggerated hierarchy** — very large display type next to very small mono labels (section numbers, meta like "01 / Selected work", year, client).
3. **Humanised + visible process** — real team photos, founder voice in copy, case studies showing sketches/wireframes/iterations (not only final shots). Small hand-drawn SVG marks (underline, circle, arrow) drawn on scroll as accents — max 1 per section.
4. **Purposeful cinematic motion** — every animation guides attention or reveals content; nothing decorative-only.
5. **Native browser features first** — cross-document View Transitions (CSS), prefetch on hover; GSAP only where CSS can't do it.
6. **Light, accessible, AI-search-ready** — performance budget in §8, WCAG 2.2 AA, case studies with concrete specifics (problem, numbers, outcome) so AI summaries can cite them.
7. **Heritage, lightly** — "Since {FOUNDING_YEAR}" as a quiet badge/timeline, not a retro style.

Avoid: brutalism/anti-design, Y2K/dial-up, museumcore, '80s excess, multi-colour dopamine palettes, heavy WebGL/3D scenes, glassmorphism (allowed only on the sticky header background), anything that hurts readability or mid-range Android performance.

---

## 1. Goals

1. Win higher-value work: UI/UX, product design, websites (₹1–10 lakh range), not ₹5k logos.
2. Prove credibility fast: real case studies, real clients, real people.
3. Be the studio's best portfolio piece itself (submit to CSS Design Awards / Awwwards after launch).

Success metrics (first 90 days after launch): ≥ 8 qualified enquiries/month via form + WhatsApp; Lighthouse mobile Performance ≥ 90, Accessibility/SEO/Best Practices ≥ 95; ranking top 10 for "ui ux design company hyderabad".

---

## 2. Positioning & messaging (🟡 draft copy — Kiran approves)

- One-liner: **GR Designing is a design & development studio in Hyderabad. We design and build websites, apps, portals and CRMs — since {FOUNDING_YEAR}.**
- Differentiator: one team does both design and code, so products are easy to use AND work. Never position as "cheap IT company".
- Hero headline options (pick one):
  - A (chosen): "We design and build digital products people actually enjoy using."
  - B: "Design that makes your business easy to choose."
  - C: "Thoughtful design. Clean code. Since {FOUNDING_YEAR}."
- Sub-line: "UI/UX, websites, apps, portals, CRMs and brand identity — designed and built by one team in Hyderabad."
- Tone: confident, plain English, short sentences. No "110%", no "best in the world", no unverifiable claims.

Services (4 pillars, grouped as DESIGN and BUILD):
1. **UI/UX & Product Design** (`ui-ux`, Design) — UX audits, user research, wireframes, UI design, design systems, interactive prototypes, mobile app design.
2. **Websites** (`web`, Build) — business & marketing websites, CMS sites, e-commerce, landing pages, performance & SEO, maintenance.
3. **Apps, Portals & CRM** (`apps`, Build) — custom web applications, customer/vendor/student portals, CRM & lead management, ERP-style admin panels & dashboards, mobile apps (cross-platform), API & payment integrations, hosting & ongoing support.
4. **Branding & Identity** (`branding`, Design) — logo & identity systems, brand guidelines, packaging, print & social creatives.
Rule: only list a capability once the team can deliver it to a paying client; mobile apps listed as cross-platform only.

Process (5 steps): Discover → Define → Design → Build → Launch & Grow.

---

## 3. Sitemap & URLs

| Page | URL | Notes |
|---|---|---|
| Home | `/` | |
| Work (index) | `/work/` | filter by service |
| Case study | `/work/{slug}/` | from content collection `work` |
| Services (index) | `/services/` | |
| Service page | `/services/ui-ux-design/`, `/services/web-development/`, `/services/apps-portals-crm/`, `/services/branding/` | from collection `services` |
| (later, SEO) | `/services/crm-development-hyderabad/`, `/services/portal-development/` | dedicated landing pages once 1–2 case studies exist |
| About | `/about/` | |
| Start a project | `/start-a-project/` | form + WhatsApp + contact info |
| Privacy | `/privacy/` | |
| 404 | `/404` | |

Global nav: Work · Services · About · **Start a project** (button). Footer repeats + contact.

Old URL redirects (301, via `.htaccess` if Hostinger, `_redirects` if Cloudflare): `/index.html`→`/`, `/about-us.html`→`/about/`, `/contact-us.html` & `/contact.html`→`/start-a-project/`, plus every other old `.html` page (list them in Phase 4 by crawling the old site).

---

## 4. Page specs

### 4.1 Home (sections in order)
1. **Header** — logo left; nav right; sticky, hides on scroll down, shows on scroll up; transparent over hero then solid. Mobile: full-screen menu overlay, focus-trapped, Esc closes.
2. **Hero** — H1 (kinetic line reveal), sub-line, 2 CTAs (Start a project / See our work), meta row: "Since {YEAR} · Hyderabad · {N}+ projects" (only verified numbers; hide item if missing). Optional: subtle looping showreel/visual on right (only if Kiran provides; otherwise typographic hero).
3. **Selected work** — 4–6 `featured: true` projects, large alternating cards (image, client, title, services tags). Desktop hover: image scale 1.04 + cursor-follow "View case study" pill.
4. **Clients marquee** — logos (greyscale → colour on hover), infinite CSS marquee, pauses on hover and with reduced motion. Hide section if < 6 logos.
5. **Services** — 3 pillars as stacked sticky cards (desktop: pinned while cards stack; mobile: plain stacked list). Each links to its service page.
6. **Process** — 5 steps; desktop horizontal with a progress line drawn on scroll; mobile vertical.
7. **Numbers** — max 4 verified stats with count-up. Hide section if not verified.
8. **Testimonials** — slider of real quotes (name, role, company, photo optional). Hide section if < 3.
9. **About teaser** — studio photo / founders, 2-line story, link to About.
10. **Final CTA** — very large type "Have a project in mind?" + button + WhatsApp link.
11. **Footer** — address (Begumpet), phone, email, WhatsApp, active social links only (Behance/Dribbble/LinkedIn/Instagram — confirm which), © {current year}. Map = link to Google Maps (no iframe embed, for performance).

### 4.2 Work index
H1 + short intro; filter chips (All / UI-UX / Websites / Apps & Portals / Branding) using Flip-style animated filtering; grid of project cards (2 cols desktop, 1 mobile).

### 4.3 Case study template
Hero (title, client, year, industry, services, cover image) → Overview (summary) → Challenge → Approach (process images) → Solution (gallery, full-bleed and 2-col image rows) → Results (metrics if any) → Testimonial (if any) → Next project link (large, image hover).

### 4.4 Service page template
H1 + intro → what's included (list) → selected related work (from `work` where services include this) → process → FAQs (accordion, with FAQPage schema) → CTA.

### 4.5 About
Story (timeline from {FOUNDING_YEAR}), what we believe (3–4 principles), team (Kiran, Pavan + others; real photos), clients marquee, CTA.

### 4.6 Start a project
Left: form. Right: phone, email, WhatsApp button, address, hours.
Form fields: Name*, Email*, Phone/WhatsApp*, Company, Service* (UI/UX · Website · Branding · Not sure), Budget* (< ₹50k · ₹50k–1.5L · ₹1.5L–5L · ₹5L+), Timeline (ASAP · 1–3 months · Flexible), Message*, honeypot field (spam). Client-side validation + accessible error messages. Success state inline (no page reload). Backend per D8.
WhatsApp prefilled text: "Hi GR Designing, I'd like to discuss a project."

---

## 5. Design system (🟡 provisional until Kiran's Figma)

### Colour tokens (`src/styles/tokens.css`)
| Token | Value | Use |
|---|---|---|
| `--color-ink` | `#0E0E10` | text, dark sections |
| `--color-paper` | `#F5F3EE` | page background |
| `--color-surface` | `#FFFFFF` | cards |
| `--color-muted` | `#6B6A67` | secondary text (check ≥ 4.5:1 on paper) |
| `--color-line` | `#E2DFD8` | borders |
| `--color-accent` | `#FF5A1F` | CTAs, highlights (one accent only) |
| `--color-accent-ink` | `#0E0E10` | text on accent |

Light page + one dark section rhythm (e.g., Services and Final CTA on ink). WCAG AA contrast everywhere.

### Typography
- Display: **Bricolage Grotesque** (variable, @fontsource-variable) — headings.
- Body/UI: **Manrope** (variable) — text, nav, buttons.
- Labels/meta: **JetBrains Mono** (400 only, @fontsource) — tiny uppercase labels, section numbers, project meta (`0.75rem`, letter-spacing 0.08em).
- Fluid type scale with `clamp()`: display-xl `clamp(3rem, 8vw, 8rem)`, h1 `clamp(2.5rem, 5vw, 5rem)`, h2 `clamp(2rem, 3.5vw, 3.5rem)`, h3 `clamp(1.5rem, 2vw, 2rem)`, body `1.0625rem`, small `0.875rem`. Line-height: display 0.95, headings 1.1, body 1.6. Letter-spacing display −0.03em.
- `font-display: swap`; preload the display font weight used in the hero only.

### Spacing, layout, radius
- 4px base spacing scale; section padding `clamp(4rem, 10vw, 10rem)` vertical.
- Container max 1440px, gutters `clamp(1rem, 4vw, 3rem)`; 12-col grid desktop, 4-col mobile.
- Radius: sm 8px, md 16px, lg 28px, pill 999px.

### Motion tokens
- Ease: `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`; `--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1)`.
- Durations: fast 200ms (hover), base 600ms (reveals), slow 1000ms (hero).

---

## 6. Components

`BaseLayout`, `SEO` (title, description, canonical, OG/Twitter, JSON-LD slot), `Header`, `MobileMenu`, `Footer`, `Container`, `Section`, `Button` (primary/secondary/ghost, magnetic option), `Tag`, `ProjectCard`, `ProjectGrid`, `FilterChips`, `ServiceCard`, `ServiceStack`, `ProcessSteps`, `StatCounter`, `LogoMarquee`, `TestimonialSlider`, `CTASection`, `CaseStudyHero`, `ImageRow`, `NextProject`, `FAQAccordion`, `EnquiryForm`, `WhatsAppButton` (floating, mobile only), `CursorFollower` (desktop only).

---

## 7. Motion spec

Global: Lenis smooth scroll (desktop only, `lerp: 0.1`; disabled on touch devices and with reduced motion), synced to GSAP ticker + ScrollTrigger. Use `gsap.matchMedia()` for all breakpoints / reduced-motion branches. Full page loads (no SPA router), so init motion once per page.

| # | Element | Animation | Trigger | Reduced motion / mobile |
|---|---|---|---|---|
| M1 | Hero H1 | SplitText by lines, each line slides up from mask (yPercent 100→0), stagger 0.08, 1s ease-out | page load | static text |
| M2 | Section headings | same line reveal, 0.6s | enters 85% viewport, once | static |
| M3 | Images in case studies | clip-path inset reveal + scale 1.1→1 | enters viewport, once | static |
| M4 | Project cards (desktop) | hover: image scale 1.04; cursor-follow pill "View" (quickTo) | hover | no cursor pill on touch |
| M5 | Services stack | cards pinned and stacking (ScrollTrigger pin) | scroll | plain list on < 1024px |
| M6 | Process line | SVG path drawn with scroll (scrub) | scroll | full line shown |
| M7 | Stat counters | count up 1.5s | enters viewport, once | final numbers shown |
| M8 | Logo marquee | CSS keyframes translateX, 40s linear infinite | always | paused |
| M9 | Buttons | magnetic pull (max 8px), fast | hover (desktop) | none |
| M10 | Page transitions | Native cross-document View Transitions in CSS (`@view-transition { navigation: auto; }`), 300ms fade + slight rise; do NOT use Astro ClientRouter (keeps GSAP simple). Enable Astro prefetch on hover | navigation | instant |
| M13 | Hand-drawn marks | SVG stroke draw (stroke-dashoffset) on key words, 0.8s | enters viewport, once | mark shown static |
| M11 | Header | hide on scroll down / show on scroll up | scroll | same (no motion, instant) |
| M12 | Work filter | GSAP Flip on filter change | click | instant |
| M14 | Hero shapes | Drop/scale in after title (`back.out`), idle float, cursor parallax, scrub drift on leave | after M1 / scroll / hover | static composition |
| M15 | Velocity marquee | Continuous translate; timeScale + skew from scroll velocity (max 6°) | always + scroll | static row |
| M16 | Work image reveal | clip-path inset + scale 1.25→1; inner yPercent parallax scrub | enters viewport / scrub | static image |
| M17 | Background morph | Body `backgroundColor` paper↔ink via ScrollTrigger onToggle (≤0.6s) at Services + Final CTA | section enter/leave | instant switch |
| M18 | Horizontal process | Pinned horizontal track (`scrub: 1`, `invalidateOnRefresh`); progress bar scaleX; 40vw step panels | scroll | vertical list + accent dots |
| M19 | Button / link micro | Button label roll (CSS); link underline draw L→R / retract R; nav current = accent dot | hover | none |
| M20 | Footer wordmark | Giant wordmark char rise (SplitText mask) + “Since {year}” mono | footer enters | static |

Rules: animate only `transform` and `opacity` (and clip-path for M3/M16). No scroll-jacking. No animation on content above the fold that delays LCP beyond 1s.

### 7.1 2D & 3D layers ✅ (2 Dec 2026)

**2D (all devices, cheap):**
- SVG + GSAP for all vector motion: hand-drawn marks (M13, DrawSVG), process line (M6), service icons that morph on hover (MorphSVG), logo reveal in footer. GSAP plugins are free.
- Lottie (`@lottiefiles/dotlottie-web`) ONLY for max 3–4 small illustrations (e.g., process steps), lazy-loaded when in viewport, each `.lottie` file ≤ 60 KB. Pause when off-screen.
- Do NOT use Rive (web runtime ≈ 1 MB gz; free-plan exports show a splash) or Spline (runtime + scene typically several MB).

**3D (one hero moment only — the "bold voice" of the home page):**
- Subject: one tactile object — e.g., 3 soft "clay/frosted" shapes representing Design · Code · Brand that slowly assemble into the GR mark. Matte/clay materials, no hyper-real chrome. Final look approved by Kiran.
- **Stage A (launch): pre-rendered 3D.** Render the scene to a seamless loop: `hero.webm` (VP9/AV1) + `hero.mp4` (H.264) fallback, 1600px wide, ≤ 6 s, ≤ 900 KB each, `autoplay muted loop playsinline`, `preload="none"` + poster image (poster = LCP element, AVIF ≤ 120 KB). Paused with reduced motion (poster only). Works on every phone.
- **Stage B (after launch, P6): interactive Three.js hero, desktop only.** Same object as a GLB (meshopt/Draco compressed, WebP/KTX2 textures, ≤ 600 KB), reacts to cursor (tilt) and scroll (assemble/rotate). Load conditions — ALL must be true: viewport ≥ 1024px, `prefers-reduced-motion: no-preference`, no `saveData`, `navigator.deviceMemory` ≥ 4 (if available), WebGL2 available. Dynamic `import()` after `load` + `requestIdleCallback`; until then show Stage A video/poster. Cap DPR at 1.5; pause render loop when off-screen (IntersectionObserver) or tab hidden. 3D JS chunk ≤ 200 KB gz (import only needed three.js modules). Canvas must never be the LCP element.
- Asset pipeline: model in Spline/Blender (or Magnific 3D generation as a starting point) → clean & optimise with `gltf-transform` → render loop video for Stage A from the same scene.
- Acceptance: Lighthouse mobile Performance stays ≥ 90 with 3D enabled; no CLS from canvas (reserved aspect-ratio box).

### 7.2 Code-built animated visuals — no stock / AI images ✅ (2 Dec 2026)

Decision (Pavan): the site does not use stock photos or AI-generated images. Every decorative visual is built in code (HTML/CSS/SVG) and animated. This is also proof of skill: the visuals themselves show that we design AND build.

Exceptions (must stay real images, added later): screenshots of real client work inside case studies, and one real team/founder photo on About (trust). Until real work arrives, project covers are generative (see below).

Components:
- `ServiceVisual` (one variant per service, shown in each service card and at the top of each service page):
  - `ui-ux`: a wireframe (grey boxes) that morphs into a finished UI card — boxes gain colour, text lines become words, a button appears; a cursor dot clicks it.
  - `web`: a browser window that assembles itself — nav bar slides in, hero block, three cards drop into a grid, scroll bar moves.
  - `apps`: a CRM/portal dashboard — sidebar, KPI tiles counting up, bar chart growing, a kanban card moving from "New lead" to "Won", a notification toast.
  - `branding`: a logo construction grid (circles/lines drawing), then the mark fills with colour, then 4 colour swatches and a type specimen "Aa" appear.
- `ProjectCover` (generative, per project until real screens exist): project colour from front-matter (`coverColor`), client initials in giant display type, 2–3 clay shapes from the hero family arranged by a seed from the slug; subtle hover motion. Never fake a client's UI.
- `ProcessIcon` (5): small line icons that draw on view (DrawSVG) — magnifier (Discover), target (Define), pen-nib (Design), brackets `</>` (Build), rocket/arrow (Launch).
- About teaser: animated studio "timeline" strip (years since founding as ticks drawing in) until the real photo exists.

Rules:
- Built with semantic-free decorative markup: wrapper `aria-hidden="true"`, real meaning stays in the text next to it.
- Animations start only when in view (ScrollTrigger / IntersectionObserver) and PAUSE when out of view; loops ≤ 1 per visual, period ≥ 6s, calm easing.
- Reduced motion: show the final finished frame, no loop.
- Mostly CSS keyframes + one GSAP timeline per visual; all visuals together add ≤ 15 KB gz JS. Only transform/opacity/stroke animations. No canvas/WebGL here.
- Colours only from tokens; must look good on both paper and ink backgrounds.

### 7.3 Project Showcase ✅ (2 Dec 2026)

Inspiration (Pavan): "exploded UI" presentations — a device in the middle, floating UI cards around it that explain the product. We build ours in code, from REAL features only.

Anatomy:
- **Frame** (`browser` | `laptop` | `phone`): code-built device chrome with the project's real screenshot inside (WebP from `src/assets/work/{slug}/`). Projects without screenshots (SchoolDesk) render a code-built UI inside the frame, labelled "Demo data".
- **Feature cards** (3–5): small paper cards (radius md, soft shadow, 1px line) floating around/overlapping the frame edges. Each: icon, title (≤ 4 words), one line (≤ 9 words), optional mini-visual: `stat` (big number), `bars`, `toggle`, `chips`, `progress`, `code` (2–3 mono lines), `toast`. Text and numbers must be true for that project.
- **Hotspots**: each card can point at a spot on the screenshot (`x%`,`y%`): an accent dot with a soft pulse + a thin curved connector line from the card to the dot (SVG, drawn on reveal).

Motion:
- On enter (once): frame rises 40px + clip-path reveal (0.9s) → connector lines draw → cards pop in staggered 0.12s from their side (scale 0.9 → 1, rotate ±4° → ±1.5°, `back.out(1.6)`), then idle float (y ±6px, 5–7s, each card different).
- Desktop + fine pointer: mouse parallax (frame 6px, cards 12–20px); hovering a card brightens it, scales 1.04 and pulses its hotspot; hovering a hotspot highlights its card.
- Mobile (< 768px): frame on top, cards become a horizontal swipe row underneath (scroll-snap), no connectors.
- Reduced motion: final layout, no float/parallax.

Data: `showcase` front-matter on each `work` entry:
`{ frame: 'browser'|'laptop'|'phone', screenshot?: image, url?: string, cards: [{ title, body, icon, visual?, value?, items?, position: 'tl'|'tr'|'l'|'r'|'bl'|'br', hotspot?: { x, y } }] }`

Used in: Home Selected work (full showcase per featured project), Work index cards (frame + max 2 cards, no connectors), case study hero (full + hotspots).

---

## 8. Technical

- Folder structure:
```
src/
  components/  layouts/  pages/
  content/ work/ services/ testimonials/   (+ content.config.ts)
  scripts/motion/ (lenis.ts, reveals.ts, hero.ts, cursor.ts, services-stack.ts, ...)
  styles/ tokens.css  global.css
  assets/ images/ logos/
public/ favicon, robots.txt, og-default.jpg
docs/
```
- `work` schema: `title, client, year, industry, services[] (enum ui-ux|web|apps|branding), summary, cover (image), gallery (image[]), challenge, approach, results? ({label,value}[]), testimonialRef?, liveUrl?, featured (bool), order (number), permissionConfirmed (bool), type (enum client|product), role (string, e.g. "Design & development"), stack (string[]), status (enum live|pilot|in-development), coverColor?`. **Projects with `permissionConfirmed: false` must not be rendered in production builds.**
- `testimonials` schema: `quote, name, role, company, photo?, verified (bool)` — only `verified: true` render.
- SEO: `@astrojs/sitemap`, canonical URLs, unique title/description per page, OG image per case study, JSON-LD: `Organization` + `LocalBusiness` (home), `Service` (service pages), `CreativeWork` (case studies), `FAQPage`, `BreadcrumbList`.
- Performance budget: JS ≤ 90 KB gz/page; hero LCP image preloaded with `fetchpriority="high"`; all other images lazy; fonts subset to Latin.
- Analytics: privacy-friendly (decide later: GA4 or Cloudflare Web Analytics).
- Accessibility: WCAG 2.2 AA; skip link; focus-visible; reduced motion honoured; forms labelled.

---

## 9. Phases & acceptance criteria

| Phase | Scope | Done when |
|---|---|---|
| P1 Foundation | Astro + Tailwind v4 + TS setup, tokens, fonts, BaseLayout, SEO component, Header, MobileMenu, Footer, Button, Container/Section, content collection schemas, placeholder pages for all routes, Lenis+GSAP bootstrap with reduced-motion handling | `npm run build` clean; all routes render; menu works by keyboard; Lighthouse a11y ≥ 95 |
| P2 Home | All Home sections with PLACEHOLDER content + motions M1–M9, M11 | matches section list; reduced-motion shows everything static; mobile 375px no overflow |
| P3 Inner pages | Work index + filter (M12), case study template, services, about, start-a-project form (UI + validation), 404, privacy, View Transitions (M10) | 2 sample case studies render from markdown; form validates |
| P4 Content & SEO | Real content from Kiran, images optimised, JSON-LD, sitemap, redirects, OG images, form backend | no PLACEHOLDER strings left (`grep -r PLACEHOLDER src` empty) |
| P6 3D upgrade | Stage B interactive Three.js hero (§7.1) behind capability checks | desktop smooth 60fps on a mid laptop; mobile unchanged; Lighthouse mobile ≥ 90 |
| P5 Launch | deploy pipeline, domain, Google Search Console, Google Business Profile link, final Lighthouse + cross-browser (Chrome, Safari iOS, Android Chrome) | live on grdesigning.com, old URLs redirect |
