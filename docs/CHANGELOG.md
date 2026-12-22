# Changelog

## Release prep — `feedback-dec15` → `main` (22 Dec 2026)

- `check-placeholders`: case-sensitive `PLACEHOLDER` / `[CONFIRM` markers; `placeholder="…"` input-hint values ignored in .html only; built-in self-test
- `ENQUIRY_FROM=noreply@grdesigning.com npm run build:prod` passes all guards (images, check-production, check-placeholders)

## Phase 24 — Hakshala joins the team; 3 + 2 layout (`feedback-dec15`)

- `about.ts` team: Hakshala (Business Analytics & Outreach, no bio line) as 5th entry; avatar `src/assets/team/hakshala.webp`
- About team grid: lg 6-col (3 + 2, row 2 centred, capped ~1000px); below lg rows of 2 with the odd last card centred at equal width
- Screenshots 1440 / 1024 / 768 / 390, light + dark in `docs/review/phase-24/`

## Phase 23 — "Start a project" popup fits desktop (`feedback-dec15`)

- Modal ≥768px: `min(760px, 100vw − 48px)` wide, `max-height: calc(100dvh − 48px)`, 2-column grid (Name | Phone, Email, Service | Industry, Message rows=3, note + Send footer)
- Title capped at 36px; tighter field padding; small inline errors; mobile single column unchanged
- `scripts/check-enquiry-modal.mjs` asserts no inner scroll + Send in view at 1440×900, 1280×800, 1366×700 (and 1440×900 with errors); screenshots in `docs/review/phase-23/`

## Feedback Dec 15.2 — Kiraann round 2 (`feedback-dec15`)

- Review markers off rendered pages; confirms in `docs/CLIENT-CONFIRM.md`
- Hero 4th slide Brand & ads; Branding & Advertising full copy
- Our story 2010–2026 timeline live; team 4-up grid; next-service details panel
- Collaboration type options; success stories band still empty/hidden

## Feedback Dec 15 — Kiraann review round (`feedback-dec15`)

- Nav: Industries plain link; home shows all 7 industries from shared data
- Branding → Branding & Advertising; service next-loop
- Address → Maps short URL; Collaborations form; project enquiry modal + slide-in
- Team: Priyanka; About timeline; success stories band; SchoolDesk SSR; service previews; readability

## Phase 22 — FTP deploy from GitHub Actions (13 Dec 2026)

- `dist/version.json` after every build; staging footer shows `build <sha> · <date>`
- Staging + production workflows: environment FTP upload (`SamKirkland/FTP-Deploy-Action@v4.3.5`), wrong-server `SITE_URL` guard, live `version.json` proof
- Removed Hostinger webhook step from staging; `docs/DEPLOY.md`; `scripts/stale-files.mjs`
- `.htaccess` denies `.ftp-deploy-sync-state.json`

## Phase 21 — Client websites live (12 Dec 2026)

- `permissionConfirmed: true` on 10 client sites; role → “Website design & development”; unconfirmed years omitted
- Real `desktop-1440-fold` covers + full gallery shots; no placeholder covers on those entries
- Little Daffodils: live URL + screenshots from littledaffodilspreschool.com (staging URL removed)

## Phase 20 — Product concepts (12 Dec 2026)

- Schema: `type: concept`, optional `credit` + `whatsInside`; concepts publishable, excluded from home Selected work, logo marquee and industry project counts
- Four concept case studies: `hr-portal`, `ats-enterprise`, `talent-matcher`, `restaurant-pos` (renamed from oluna; old brand assets removed)
- `/work/`: “Product concepts” section + Concepts filter chip; Concept badge on cards / related / industries Our work
- Business & corporate industry match adds `hr|recruit`

## Phase 19.1 — Remove Acme placeholder (12 Dec 2026)

- Services CRM mini-visual: “Acme Co” / “Deal closed” → “New enquiry · Website” / “Proposal sent” / “Project won”

## Phase 15.10 — Hero progress bars (12 Dec 2026)

- Replaced “Website · Parent app · Office portal” labels with 3 slim progress bars (40×3px, 12px gap, 44×24 hit area)
- Bars keep tablist behaviour + aria-labels; reduced-motion skips fill animation

## Phase 16.2 — Fixed-timestep hero physics (12 Dec 2026)

- Physics + `dotA` run at fixed 16.667ms steps (max 4/rAF), independent of draw rate
- Draw: 60fps on fine-pointer desktop ≥700px; 30fps cap on touch / narrow / ≤4 cores
- Circles on desktop; square dots only on the capped path

## Phase 18 — Analytics + redirects + image sizes (9 Dec 2026)

- Production workflow passes `PUBLIC_GA4_ID` from repo variable (warns if empty; never hard-coded); staging stays GA-free
- Contact events: verified `generate_lead` fires once per valid submit; `tel:` links track `click_call`; floating WhatsApp tracks `click_whatsapp`; documented in `docs/ANALYTICS.md`
- `public/.htaccess`: single-hop HTTPS + `www.grdesigning.com` → `https://grdesigning.com`; exact-match 301s for `/index.html`, `/index.php`, `/services.html`, `/contact.html`, `/about.html`, `/portfolio.html`
- Image pipeline: `fallbackFormat="webp"` + `quality={80}` across all `<Picture>`/`<Image>` components; `scripts/check-images.mjs` fails builds if any `dist/_astro` raster image > 600 kB or grows larger than its source

## Phase 17 — Production build pipeline (7 Dec 2026)

- Manual `deploy-production.yml` (workflow_dispatch + `v*` tags) → branch `deploy-production` only; never staging/main
- `build:prod` + strict placeholder guard + item-2 dist checks; A11 From from env/external file (unset fails the job)
- Enquiry production From no longer invents `noreply@grdesigning.com`; LocalBusiness JSON-LD omits unconfirmed hours (A2)

## Phase 15.9 — Hero clean-up (4 Dec 2026)

- Removed “Sample screens…” caption; stage URL `sunrisepreschool.in` → `yourschool.in`
- Removed Scroll hint (markup, CSS, keyframes)

## Phase 15.8 — New logo + contact intro alignment (4 Dec 2026)

- Montserrat path wordmark: GR accent 700 + DESIGNING currentColor 300; tagline footer/OG only; dark-tile favicon
- `Logo.astro` / `LogoTagline.astro` inline SVGs; Header brand + footer wordmark wired; OG regenerated
- PageHero intros centred (contact/start-a-project use `intro` prop; slot pages centred)

## Phase 15.7 — Theme toggle + favicon (4 Dec 2026)

- Theme toggle: remove `hidden` from moon SVG (Tailwind v4 `[hidden]` preflight); aria-label / aria-pressed update on toggle
- Temporary favicon: orange “gr” tile SVG + favicon.ico + apple-touch-icon.png

## Phase 15.6 — Page title scale (4 Dec 2026)

- New `--text-page-title` (40→64px) for every inner-page h1; `--text-display-xl` remains home-hero only
- PageHero / education / services / 404 (+ About hero) switched; titles >40 chars use `max-width: 22ch` + `text-wrap: balance`

## Phase 16.1 — Hero assemble canvas perf (4 Dec 2026)

- Idle-deferred start (ric timeout 2.5s / 300ms fallback), ~30fps draw cap, rect dots, fine-pointer-only repel

## Phase 16 — Hero assemble (4 Dec 2026)

- Full-width centred hero: stage-driven word cycle (websites → apps → portals); removed NEW badge, enjoy mark, mono meta, HeroShapes, HeroBuildFrame
- New canvas assemble stage (`HeroAssemble` + `hero-assemble.ts`) ported from `docs/prototypes/hero-assemble-v2.html` — fictional preschool sample screens only
- Fold: whole stage visible at 1440×900; short desktop (max-height 800px) uses h1 ≤52px and stage `aspect-ratio: 3/1`

## Phase 15.5 — Nav dropdowns (4 Dec 2026)

- Industries dropdown: 2-column grid, wider panel clamped on-screen; oneLine as muted sans; `data-lenis-prevent` + `overscroll-contain`
- More panel (lg): same 2-col industries layout; mobile menu scroll panels also Lenis-prevented

## Phase 15.4 — Industries groups (4 Dec 2026)

- Regrouped to 7 industries (education → products) with tags, needs, oneLine; old work filter slugs alias to business/products
- Rich /industries/ cards: chips + needs + Our work + thumbnail; count 0 → “Ask for examples →” (never “0 projects”)
- Added How we work / Don’t see your industry sections; removed duplicate CTA on this page; ItemList JSON-LD

## Phase 15.3 — About trims (4 Dec 2026)

- Pavan bio: drop “8+ years”; now “UI/UX designer and full-stack developer — designs and builds websites and web apps.”
- Removed Visit the studio from About (address stays in footer); page ends Team → CTA → footer

## Phase 15.1 — Team avatars + Kiraann (4 Dec 2026)

- Visitor spelling **Kiraann** (About story/timeline/team, HeroBuildFrame cursor, blog author enum, CONTENT_FINAL)
- Team of 3: Kiraann, Pavan, Bhanu — illustrated WebP avatars (4:5, full colour, dark-mode surface tile); removed photoSlot / grayscale photo markup
- Bhanu: UI/UX Designer · “Designs interfaces and user flows.”

## Phase 15 — About page (4 Dec 2026)

- Hero: 2-line H1 (≥1024) + centred intro; fanned real-work strip (SchoolDesk, Little Daffodils, O’Luna floor, WorkUtilities) with parallax
- Our story: 2-col prose + vertical scrubbed timeline; removed horizontal timeline box + duplicate milestone cards
- Principles: 4 icon cards in one row; always-get: 5 icon cards (draft-gated A6); team: 2 centred monogram cards (photo-ready)
- Replaced Clients marquee with Visit the studio (address/phone/email + Maps link; hours hidden until A2)
- Height @1440: staging+drafts 4,200px · prod 3,842px; Lighthouse mobile Perf 95 · A11y 100 · CLS 0

## Phase 14c.1 — Ship backdrop-filter (3 Dec 2026)

- Header glass: write only unprefixed `backdrop-filter` (hand-writing both collapsed to `-webkit-` only; Chrome ignored it)
- Set Vite `build.cssTarget` to include Safari 15 so Lightning CSS emits both standard + `-webkit-` blur
- Regenerated `package-lock.json` so CI `npm ci` no longer falls back to `npm install`

## Phase 14c — Solid glass nav (3 Dec 2026)

- Scrolled nav: 88% paper/surface glass + blur(16px) saturate(160%), line border, soft shadow; 97% opaque fallback without backdrop-filter
- Always visible (removed hide-on-scroll-down); transparent only at top of hero pages; fixed inline transparent bg overriding glass

## Phase 14b — Two-line hero (3 Dec 2026)

- ≥1024px: H1 is exactly 2 lines — "We design & build [word]" / "people enjoy using."; no `text-wrap: balance`; full container width
- Rotator slot fixed to widest word ("websites"), left-aligned; 768–1023 stays 3 lines
- Hero @1440 ~1,093px (≈ one line shorter)

## Phase 14 — Service pages related work (3 Dec 2026)

- Related work on all service pages: every publishable project for that service key (featured/order first, then archive); branding with 0 projects hides the section
- Shared `RelatedWorkCard` (browser frame 16:10, one line, type·status, Visit site when `liveUrl`); 3-col ≥1024 — replaced old ProjectShowcase grids
- Education industry page uses the same card grid (includes archive)
- Staging counts: Web 12 · Apps 4 · UI/UX 3 · Branding 0; web related section ~2,368px @1440

## Phase 13.3 — Scroll-linked motion (3 Dec 2026)

- Reveals back: section headers + card grids (y 24→0, opacity, 500ms, stagger 80ms, once at top 85%)
- Services: scrubbed card rise (no pin); mini visuals build once at ≥50% visible
- Process: scrubbed connector line + numeral accent fill (horizontal desktop / vertical mobile)
- Selected work: screenshot parallax −24px scrubbed; hero once-per-session kept
- Home height 6,578px; JS ≈73 KB gz; Lighthouse mobile Perf 96 · A11y 100 · CLS 0

## Phase 13.2 — Rich services, process, industries (3 Dec 2026)

- Services: dark band + 2×2 hybrid cards with mini ServiceVisual (~40%); no pin (875px @1440)
- Process: outlined 01–05 numerals, hover/focus fills accent; 5-col row (530px @1440)
- Industries chips 48px tall (24px icon in 40px accent-tint tile); /industries/ icons 32px in 56px tile
- Home height 6,578px; Lighthouse mobile Perf 96 · A11y 100 · BP 100 · SEO 100 · CLS 0

## Phase 13.1 — No truncation + numbering (3 Dec 2026)

- Home work + process: removed line-clamp; short blurbs that fit ≤2 lines (SchoolDesk / Little Daffodils / O'Luna / Stock Analyzer + 5 process steps)
- Explicit section numbers 01–06 on Home; label spacing `01 — Clients` (nbsp); Clients uses centred SectionHeader

## Phase 13 — Organised layout system (3 Dec 2026)

- Restored brand `--color-accent: #ff5a1f`; added `--color-accent-text` (#e84e12 light / #ff5a1f dark) for large accent text only
- One container (1200px), section rhythm (120/80/64), shared `SectionHeader` + `.surface-card`
- Home: compact hero Build crop; 2×2 work cards (no full showcases); light 2×2 services (no pin); centred industries; 5-col process (no horizontal pin); about teaser two plain lines
- Applied card/header rhythm to /work/, /services/, /industries/, /about/, /blog/
- Home @1440×900: **12,870 → 6,350px**; no pinned sections; Lighthouse mobile Perf 97 · A11y 100 · BP 100 · SEO 100 · CLS 0

## Phase 12.1 — Solid rotator + blog date filter (3 Dec 2026)

- Hero rotator: solid `--color-accent` fill (no outline); reduced-motion “digital products” same; accent token `#e84e12` for ≥3:1 on paper (was 2.81:1)
- Blog lists / related / RSS / nav / sitemap: `draft: false` AND `date <= build day`; staging still builds draft direct URLs

## Phase 12 — UI8 craft pass (3 Dec 2026)

- Home shortened: removed Numbers + Testimonials; order Hero → Clients → Work → Services → Industries → Process → About (12+ years line) → CTA
- Section labels auto-numbered via CSS counters; `--text-label` → 14px; thin overlay scrollbar; mock-UI `role="img"`
- Scroll-triggered reveals removed (~39 `data-reveal` sites); hero intro + Build once per session
- Sibling card line equalization (services / process / industries); RSS at `/blog/rss.xml`
- Lighthouse mobile `/` (prod): Perf 100 · A11y 100 · BP 100 · SEO 100; LCP 1.3s, CLS 0

## Phase 11c — Blog live (3 Dec 2026)

- Replaced placeholder posts with `docs/blog-drafts/` (2 published 2026-12-03; `one-website-five-branches` draft 2026-12-17; cost post stays draft)
- Nav/footer Blog link when ≥2 published; BlogPosting JSON-LD; end CTA uses post’s last internal link
- Sitemap includes both published posts; drafts excluded from production

## Phase 11a — Hide draft scaffolding on staging (3 Dec 2026)

- `PUBLIC_SHOW_DRAFT_MARKERS` (default false): hides DRAFT badges/tints and `[CONFIRM …]` UI; confirm-only elements omitted
- Removed visible STAGING pill (noindex / robots Disallow / `PUBLIC_SITE_ENV=staging` unchanged)
- Staging HTML grep: DRAFT / `[CONFIRM` / PLACEHOLDER / STAGING visible text = 0

## Phase 11b — Hero rotating word (3 Dec 2026)

- Home H1 = 3 lines: "We design & build" / outlined rotator (websites→apps→portals→CRMs→brands) / "people enjoy using." (underline on enjoy)
- Slide-up mask rotation 2.2s, pause off-screen/tab-hidden; width locked to widest word; sr-only full sentence; reduced-motion → "digital products"

## Phase 10b.1 — Distinct SchoolDesk screens (3 Dec 2026)

- `screenshots.mjs --schooldesk`: Skip tour if present; navigate via sidebar + heading waits (hash alone was blocked); logout → Parent mobile; fail on identical md5 or visible `DEMO TOUR`
- Recaptured 6 distinct WebPs (dashboard/enquiries/fees/attendance/students + parent)
- Staging enquiry From → `noreply@iampavan.com` (SPF); production From still `[CONFIRM A11]`

## Phase 10b — SchoolDesk real screenshots (3 Dec 2026)

- `screenshots.mjs --schooldesk` against admin.littleintellects.in demo (Admin + Parent; sample data)
- Case study: browser showcase + dashboard screenshot; gallery enquiries/fees/attendance/students/parent; feature cards updated; code-built demo removed
- Home / Work / Education glance use the real dashboard (enquiry toast kept on Education)

## Phase 10 — Content application (3 Dec 2026)

- `src/data/site.ts`: foundingYear `'2014 [CONFIRM A1]'`; hours `'Mon–Sat, 10:00 am – 7:00 pm IST [CONFIRM A2]'`; responseTime confirmed; geo 17.4435/78.4710; Facebook social active; added `foundingYearClean()` helper
- `src/data/home.ts`: process bodies from CONTENT_FINAL; aboutTeaser story; stats → Years 12+ verified; Projects/Clients tiles removed (A3/A4 pending); `getClientLogos` stub; `getHeroMeta` uses `foundingYearClean()`; Industries computed dynamically in StatCounter
- `src/data/about.ts`: hero intro real; `story` 3-paragraph array; milestones 4 real entries; principles drop PLACEHOLDER; team Kiran/Pavan real roles + bios, WebArrow note removed; photoSlot `show:false`; alwaysGet `[CONFIRM A6]`; `getAboutMilestones` → non-draft always
- `src/pages/about.astro`: story paragraphs rendered; principles DraftBadge removed; team uses `bio` field; photoSlot conditional on `show`; `hasConfirmNote` for team DraftBadge
- `src/pages/index.astro` + `about.astro`: description uses `foundingYearClean()`
- `src/components/Footer.astro`: industries limited to first 5 priority slugs; founding year via `ConfirmCopy`
- `src/components/home/LogoMarquee.astro`: sources client wordmarks from work entries via `getClientWordmarks()`; text wordmarks; CSS `@keyframes marquee-scroll`; pause on hover/focus-within; reduced-motion = static wrap; JS calibrates speed to 40 px/s
- `src/components/home/StatCounter.astro`: dynamic industries count from `industriesWithProjects()`
- `src/lib/content.ts`: added `getClientWordmarks()`
- `src/content/services/*.md`: drop PLACEHOLDER; Mobile apps → Installable web apps (PWA); FAQs with [CONFIRM A8]/[CONFIRM A9]; body paragraphs from CONTENT_FINAL
- `src/pages/privacy.astro`: real short policy; December 2026; no PLACEHOLDER; DraftBadge removed
- `src/pages/start-a-project.astro` + `contact.astro`: response line = `site.responseTime`; `hasConfirmNote` for hours flag
- `src/components/home/TestimonialSlider.astro`: show when ≥1 verified testimonial (was ≥3 placeholders)
- Placeholder testimonials moved to `docs/parked-work/`; `src/content/testimonials/` now empty (section hidden in both prod + staging)

**Open confirms remaining:** A1 (founding year), A2 (office hours), A3 (projects count), A4 (clients count), A5 (Kiran's title), A6 (alwaysGet items), A7 (native apps), A8 (timelines), A9 (ownership), A10 (testimonials)

## Phase 9c — Dark mode (3 Dec 2026)

- Default light; header + mobile sun/moon toggle; `localStorage` + inline head script (no flash)
- `[data-theme="dark"]` token overrides in `tokens.css` only; accent + accent-ink unchanged

## Phase 9b — Enquiry email endpoint (3 Dec 2026)

- `public/api/enquiry.php` + config (staging → pavan only; production → info@ + CC pavan); honeypot, 3s min fill, IP rate limit
- `.htaccess`: POST-only `/api/*.php`; deny rate-limit + config; `PUBLIC_FORM_ENDPOINT=/api/enquiry.php` on staging workflow + `build:prod`
- Forms: loading/success; failure falls back to WhatsApp with message prefilled

## Phase 9a.1 — Industry filter (3 Dec 2026)

- Work `?industry=` + chips cover featured and archive; archive-only industries show “No featured case study yet — client sites below”
- Industry one-liners checked against real projects (Games line no longer mentions venues)
- Floating CTA `aria-label="Let's build yours — start a project"`

## Phase 8d.2-C — Stock Analyzer fixes (3 Dec 2026)

- Challenge replaced with Pavan’s factual brief; year → 2026; Overview notes ~3 months / 52 commits
- Approach: dropped redundant demo-ticker sentence (disclaimer remains in body)
- Re-imported screenshots after 8d.2-A.1 (realistic chart, no win-rate zeros, Demo mode chip)

## Phase 9a — Layout fixes (3 Dec 2026)

- Footer: removed duplicate CTA; “Designing” solid `--color-on-ink` (no outline); founding year → `[CONFIRM founding year with Kiran]`
- Hero “design” outline: 2px ink stroke at full opacity; nav items equal height + SVG chevron
- `src/data/industries.ts` + `/industries/` grid; Education keeps dedicated page; Work `?industry=` filter; nav/footer/mobile list visible industries + All industries
- Floating CTA “Let's build yours →” (scroll-gated, hides over page CTA/footer; off on contact/start-a-project)
- Accent buttons keep `--color-accent-ink` (ink on orange) for WCAG AA

## Phase 8d.2-B — Stock Analyzer product case study (3 Dec 2026)

- Status `private` → pill “Private tool”, browser bar “Private”, no live link
- Featured product entry `stock-analyzer` (demo screenshots; disclaimer in body; no performance claims)

## Phase 8d.1 — Archive + O'Luna fixes (3 Dec 2026)

- Status: `delivered` (+ optional `statusPill`); past sites no longer show “In development”; Little Daffodils = Delivered / Launching soon + Preview link
- Parked NeuralNext + ReturnsReady → `docs/parked-work/` (`git mv`)
- Archive cards: buyer-facing one-liners, stack meta (max 3), clearer section subtitle; FK Healthcare re-shot without popup
- O'Luna: challenge `[CONFIRM…]`, removed public internal note, 4-screen gallery (Waiter / Menu / KDS / Admin)
- `scripts/check-placeholders.mjs` + `npm run build:prod`; AGENTS: no internal notes in public copy

## Phase 8d — Work archive + batch 2 (2 Dec 2026)

- Schema: `tier` (featured|archive), `status: concept` (“Client demo” / browser “Demo”), `build` (custom|theme); archive skips `[slug]` pages
- Batch 2 entries #9–#17 (`permissionConfirmed: false`); O'Luna featured + laptop showcase; theme builds labelled “Theme customisation + development”
- `scripts/screenshots.mjs --local` (+ `--oluna` PIN login flow; `--skip-hero` for Atla)
- `/work/` “More client work” archive grid; PEERLEARNZ on education; WebArrow line on About; Home “Industries we've built for” strip from visible entries

## Phase 5b.1 — Education page fixes (2 Dec 2026)

- SchoolDesk glance uses dashboard demo (fees / attendance / enquiry toast) — not CRM pipeline
- Schools row = schools only; PEERLEARNZ under “Ed-tech we’ve worked with”
- Privacy FAQ: drop unconfirmed “audit logs”; confirm note points to Pavan / SchoolDesk
- Showcase: `overflow-x-clip` + hide L/R floating cards at 1024–1279
- Hero: phone branch picker + SchoolDesk enquiry toast (CSS motion, reduced-motion static)

## Phase 5b — Education industry page (2 Dec 2026)

- `/industries/education/`: hero + demo CTA, What schools get, SchoolDesk apps visual, education case cards, schools row (draft badges), FAQs, Service JSON-LD + EducationalOrganization audience
- Linked from Footer, Header/More/Mobile Industries, Apps service page, education case studies
- Home a11y: only weighted miss was `color-contrast` (FeatureCard icon + SchoolDesk/LIVE chips) — solid accent + ink text

## Phase 5a — Performance + analytics (2 Dec 2026)

- Lighthouse mobile (prod preview): `/` 100/96/100/100 · `/work/` 100/96/100/100 · `/services/apps-portals-crm/` 100/96/100/100 · `/start-a-project/` 100/100/100/100 (Perf/A11y/BP/SEO); LCP ≤1.2s, CLS 0, TBT ≤5ms
- Motion: high-priority chunks after hero; idle for the rest; skip `cursor`/`magnetic` on coarse pointers; eager showcase `fetchpriority=high`
- A11y polish: SplitText skips focusable parents; DraftBadge/Tag/hero chip contrast; muted token; marquee outline fill
- GA4 via `PUBLIC_GA4_ID` (off on staging / empty): load after `load`+idle; events `generate_lead`, `click_whatsapp|phone|email`, `view_case_study`, `select_service`

## Phase 8c.1 — Footer polish (2 Dec 2026)

- Outlined “Designing”: ink fill (`-webkit-text-fill-color`) + paper stroke + `paint-order` (no internal contour lines)
- Staging pill: when footer is in view, dock bottom-right (desktop) / top-right (mobile) — clears legal row

## Phase 8c — Footer redesign (2 Dec 2026)

- Ink footer: CTA (“Have a project in mind?”) + Start a project + WhatsApp
- 4 columns — Studio / Services (icons) / Industries (Education soon) / Contact
- Split wordmark: accent “GR” + outlined “Designing”, cropped ~70%, rise-in (M20); mono © · Since · Hyderabad · Privacy

## Phase 8b — Contact page + Blog (2 Dec 2026)

- `/contact/`: Let’s talk, Start a project + General enquiry cards, studio details, LocalBusiness JSON-LD (PLACEHOLDER geo/hours/response)
- Blog collection (MDX): 4 draft posts from BLOG_PLAN; `/blog/` index (featured + grid + tag chips); `/blog/[slug]/` (68ch, sticky TOC, related, CTA); Article JSON-LD; `/rss.xml`
- Deps: `@astrojs/mdx`, `@astrojs/rss`, `@astrojs/markdown-remark` + `rehype-slug` (unified processor)

## Phase 8a.1 — Hero priority + mega thumbs (2 Dec 2026)

- Hero + SplitText static in base motion chunk; other lazy modules after hero start / `requestIdleCallback` (base ~55.7 KB gz)
- Mega-menu Apps thumbnail: final KPIs 128 · 24 · 9 (won card + toast), not animated zeros

## Phase 8a — Navigation (2 Dec 2026)

- Primary nav: Home · Work · Services · Industries · About · Contact (+ Blog via `hasBlog` ≥ 4 non-draft)
- 1024–1279: collapse Industries/Blog/Contact into More ▾; xl+ full links
- Tabler-style icons on Services/Industries mega items + every mobile sheet link
- Minimal `blog` collection + `hasBlog()`; contact stub page; footer Explore respects Blog gate

## Phase 6d — Build animation polish (2 Dec 2026)

- Café Launch layout: real hero (sub + large cup ~45% left col, cards ~34% right)
- Clay shapes mostly outside frame (≤20% edge); mobile one 56px bottom-right
- Desktop frame `16/9` + `max-height: calc(100vh - 220px)` so chips stay on-screen
- Mobile timeline: Wireframe ends by 1.5s within 8s total

## Phase 6c — The Build animation (2 Dec 2026)

- `hero-build.ts` (lazy, ~2.4 KB gz): Wireframe → Design → Build → Launch (~12s desktop / ~8s mobile)
- Stage chips + progress under frame; loop ×3 then Replay; pause off-screen; reduced motion = static Launch
- Kiran/Pavan cursors, swatch, code panel (desktop) / bottom sheet (mobile), URL type-in, Live + perf + toast

## Phase 6b polish (2 Dec 2026)

- Outline “design”: paper fill + ink stroke (no grid strikethrough)
- Clay shapes: ≤~25% edge overlap; mobile one 64px bottom-left shape
- Mobile Launch frame: headline + CTA + 2 cards; toast at bottom
- Hero top padding mobile = header + 24px; staging pill bottom-left on mobile

## Phase 6b — Hero v2 layout (2 Dec 2026)

- Centred hero: badge pill (SchoolDesk), outline “design” + accent “build”, enjoy underline, CTAs, mono meta
- Static “The Build” Launch frame (Lumen Café demo) with reserved aspect; clay shapes at frame corners
- Blueprint grid + accent glow; badge shine; desktop tilt→flat scrub; shapes parallax/float
- Old boxed HeroShapes aspect container removed (shapes live around the frame)

## Phase 4f — Reliable Hostinger deploy (2 Dec 2026)

- `deploy-staging` publish: `force_orphan: false` (fast-forward pulls)
- Post-publish step: `POST` `HOSTINGER_WEBHOOK_URL` (optional secret) after 10s sleep
- README: document the Actions secret + hPanel webhook

## Phase 7d — Small showcase polish (2 Dec 2026)

- SchoolDesk demo: compact 4-row Recent enquiries + “View all →”; Today 5-bar chart with accent on Friday + caption
- Browser chrome: `in-development` shows muted “Preview” instead of staging URL
- Code feature card wraps so the full path line stays visible

## Phase 7c — Showcase fixes (2 Dec 2026)

- Little Daffodils: capture staging fold (hide PREVIEW), `status: in-development`, outcome for pending launch, showcase from SHOWCASE_CARDS; `initials: LD`
- Optional work `initials` front-matter; ProjectCover defaults to first letters of first two title words (fixes "LP")
- SchoolDesk demo dashboard: KPI mini visuals, recent enquiries list, Today attendance strip, Demo data label
- Home Selected work: max 3 showcases (SchoolDesk → WorkUtilities → Little Intellects) + prominent View all work
- Home height (scroll): 1440×900 **13119 → 12650** px; 375×812 **12124 → 11771** px

## Phase 7b — Showcase everywhere (2 Dec 2026)


- Fill `showcase` for playhubplace + schooldesk-erp (laptop + `SchoolDeskDemo`, demo data); skip little-daffodils (no screenshot)
- Home Selected work: full showcase per featured project, alternating text alignment
- Work index: compact showcase (frame + ≤2 cards, no connectors/hotspots, hover lift)
- WorkUtilities hotspots re-checked on fold screenshot: privacy pill ~45%/37%, Popular chips ~50%/50%
- Hotspots slot on DeviceFrame clip so % match screenshot area

## Phase 7a polish — Showcase layout (2 Dec 2026)

- Larger centred frame (`min(820px, 62%)`); cards ~280px overlapping frame edges (max 2/side)
- Short cubic connectors after entrance (ResizeObserver); fix stray long-line bug
- WorkUtilities hotspot tweaks; mobile swipe counter `n/total`

## Phase 7a — Project showcase component (2 Dec 2026)

- `ProjectShowcase` + DeviceFrame / FeatureCard / Hotspot; lazy `showcase.ts` motion (§7.3)
- `showcase` schema on work; filled for workutilities + little-intellects
- Case study hero uses showcase when present (ProjectCover / shot frame remain fallback)

## Phase 4e — Fix lockfile drift + CI fallback (2 Dec 2026)

- Regenerate `package-lock.json` so top-level `@emnapi/core` + `@emnapi/runtime` are present again
- Staging workflow Install: `npm ci` with fallback to `npm install` (warning on drift)
- AGENTS.md: require local `npm ci` after any dependency change

## Phase 6a — Header v2 floating pill nav (2 Dec 2026)

- Floating pill header: logo + GR monogram, centred nav (Work / Services mega-menu / Industries / About), WhatsApp + CTA
- GSAP morph after 80px scroll (glass blur only here); hide on scroll down / show on up
- Services mega-menu with static ServiceVisual thumbs; Industries “Coming soon”
- Mobile full-screen sheet with services accordion + staggered reveals
- Staging pill: top-left on mobile, bottom-left on desktop

## Phase 3.9 — Screenshot assets WebP (2 Dec 2026)

- `scripts/screenshots.mjs`: WebP (sharp q82 effort 5); full-page height capped at 6000px
- Convert workutilities / little-intellects / playhubplace PNGs → WebP; delete raw PNGs
- Remove `little-daffodils/` captures (wrong live site); config URL → `https://school.iampavan.com`

## Phase 3.8 — Case study copy v1 (2 Dec 2026)

- Apply Summary / Challenge / Approach / Outcome / Facts from `docs/CASE_STUDY_COPY.md` to work projects 1–6 (permissionConfirmed unchanged)
- Optional `outcome` on work schema; case pages render it; `[CONFIRM …]` notes show as DraftBadge-styled markers
- About: DRAFT “What you always get” list (staging / drafts flag)

## Phase 4d — Fix mobile motion init (2 Dec 2026)

- `gsap.matchMedia` adds always-matching `isMobile: (max-width: 1023px)` so phones run `initMotion`
- Work index: single filter row `All · Client/Products | services` (one All)

## Phase 4c — Fix staging CI (2 Dec 2026)

- Align CI/local on Node 24 (`.nvmrc`, Actions); keep `engines.node` `>=22.12.0`
- Actions: `checkout@v5`, `setup-node@v5`
- Regenerate `package-lock.json` with npm 11 so `npm ci` works in CI

## Phase 4b — Hostinger staging deploy (2 Dec 2026)

- GitHub Actions: build staging on `main` push → orphan publish to `deploy-staging`
- `public/.htaccess`: HTTPS, trailing slash, 404 → `/404.html`, cache for `/_astro/*` + HTML
- README Deploy: Hostinger Git steps (replaces Vercel)

## Phase 4 — Staging guard (2 Dec 2026)

- `PUBLIC_SITE_ENV=staging`: every page `noindex, nofollow`; `robots.txt` Disallow `/`; sitemap integration off; fixed “STAGING — not the live site” pill
- Production default unchanged when env unset
- README Deploy section (staging vs production env vars, Node 22, `dist`)

## Phase 3.7 — Add NeuralNext (2 Dec 2026)

- New draft client entry `neuralnext` (order 8, `permissionConfirmed: false`, no `liveUrl`)
- Screenshot config: `neuralnext` with empty URL + delivered-build note
- Year front-matter left as provisional `2024` with TODO until Pavan confirms

## Phase 3.6 — Portfolio entry corrections (2 Dec 2026)

- SchoolDesk: remove pilot school name + `~200` results from production copy; generic Hyderabad preschool summary; TODO for Naveen’s OK
- Little Intellects / Little Daffodils: honest theme roles + real stack lists
- WorkUtilities: repo stack + `{ Free tools: 131 }` (no traffic numbers)
- Screenshot config URLs for little-intellects + little-daffodils; SchoolDesk / ReturnsReady stay empty

## Phase 3.5 — Real portfolio entries (2 Dec 2026)

- Work schema: `type`, `role`, `stack[]`, `status`; mono tags on cards + case study meta
- Work index: second chip group All · Client work · Our products (AND with service filter; `?type=` + `?filter=`)
- Six real entries from CASE_STUDIES (products `permissionConfirmed: true`; clients false); placeholders removed
- Screenshot script: `scripts/screenshots.mjs` + `screenshots.config.json` → `src/assets/work/{slug}/`
- Case study: DeviceFrame (browser/phone) when screenshots exist; ProjectCover remains fallback
- No `liveUrl` until blockers clear (quality gate)

## Phase 3.1 — Inner pages polish (2 Dec 2026)

- Contact WhatsApp fallback: `encodeURIComponent` (`%20` / `%0A`), human-readable service/budget/timeline labels, field order Name→Company→Email→Phone→Service→Budget→Timeline→Message
- After WhatsApp open: inline status + mailto fallback with same body; form values kept
- Specific validation copy; phone requires 10+ digits
- Start a project intro response-time line marked PLACEHOLDER + Draft badge
- About: hero Draft badge inline with intro (no lone badge gap); timeline first/last milestone labels start/end aligned to dots
- Service detail hero visual: `lg:w-[min(520px,40vw)]` at 4:3

## Phase 3c — About, contact, 404, privacy (2 Dec 2026)

- `/about/`: story timeline (story size + milestones), principles, team monogram avatars + photo slot, clients marquee, CTA
- `/start-a-project/`: two-column layout; pill radios; blur/submit validation; `?service=` preselect; WhatsApp fallback when `PUBLIC_FORM_ENDPOINT` unset; honeypot + success/error states
- `/404`: tipped clay shapes with gentle wobble (static on reduced motion); links Home / Work / Start a project
- `/privacy/`: long-form PLACEHOLDER policy (max 68ch) + Draft badge
- JS gz (drafts build): base entry ~51 KB; largest page still under 90 KB budget

## Phase 3b — Services (2 Dec 2026)

- Step 0b: work filter Flip only on card wrappers (`scale: false`, `nested: false`); clear Flip styles + `ScrollTrigger.refresh()`; first visible card gets `is-span-full`
- Step 0: motion modules lazy-loaded via dynamic `import()`; Flip / DrawSVG / SplitText only in modules that need them
- `/services/`: Design + Build index with alternating rows + ServiceVisual
- `/services/[slug]/`: hero + visual, includes grid, related work, compact process + ProcessIcons, FAQ accordion, Service + FAQPage + BreadcrumbList JSON-LD
- JS gz (drafts build): base entry ~51 KB; `/` ~67 KB; `/work/` ~70 KB; `/services/` ~61 KB (page target ≤ 75 KB)

## Phase 3a — Work index + case study (2 Dec 2026)

- `/work/`: PageHero, filter chips (Flip M12 + `?filter=`), 2-col grid with ProjectCover; empty state when no publishable work
- `/work/[slug]/`: case study template — meta, sticky TOC, Overview→Results, gallery M16, next project, CreativeWork + BreadcrumbList JSON-LD
- Shared: `PageHero`, `lib/seo.ts`; M10 `@view-transition` + `view-transition-name: project-{slug}`; Astro prefetch on hover
- JS gz ~69 KB (largest shared bundle)

## Phase 2.9d — About timeline (2 Dec 2026)

- About teaser: placeholder photo replaced with animated `AboutTimeline` strip (ticks draw in)
- Founding year stays PLACEHOLDER-safe (start labeled “Founded” until D5); end = current year

## Phase 2.9c — Process icons (2 Dec 2026)

- `ProcessIcon` (5): magnifier, target, pen-nib, brackets, launch arrow — DrawSVG on view
- Wired into Process desktop panels and mobile list; reduced motion = full strokes

## Phase 2.9b — Generative project covers (2 Dec 2026)

- `ProjectCover`: `coverColor` wash, client initials, 2–3 clay shapes seeded from slug
- Optional `coverColor` on work schema; placeholders Alpha/Beta set
- Replaces cover images in `ProjectCard`; M16 clip-reveal + parallax kept; subtle hover drift

## Phase 2.9a polish — Visual loops (2 Dec 2026)

- Loops return to a meaningful base via 0.4s crossfade (no empty white frames)
- UI/UX: cursor travels to Continue, press + ripple, ✓ Saved, hold 1.5s
- Apps: KPI count-up from 0; bars `scaleY` from bottom each loop
- Branding: construction grid base; G monogram (arc + bar) then fill, swatches + Aa inside frame

## Phase 2.9a — Service visuals (2 Dec 2026)

- `ServiceVisual` with 4 variants (`ui-ux`, `web`, `apps`, `branding`) per spec §7.2
- `visuals.ts`: one GSAP timeline per visual; play in view / pause off-screen; loop ≥ 6s; reduced-motion = final frame
- Home service cards: visual top on mobile, right on desktop (aspect 4:3, max 420px); also on service pages

## Phase 2.8 — Apps, Portals & CRM offer (2 Dec 2026)

- Service enum: added `apps` (tag label “Apps & Portals”)
- New service `apps-portals-crm`; Websites renamed (was Websites & Development); Branding order 4
- Home: hero “design and build”, new sub-line, Design + Build services (4 cards + DESIGN/BUILD labels), marquee copy
- Site tagline + home meta / Organization JSON-LD description updated to design & development one-liner
- Hero desktop clamp tightened so H1 + CTAs stay above the fold

## Phase 2.7 — Home leftovers (2 Dec 2026)

- Final CTA: `data-reveal="fade"` (rise+fade, no line-mask) so the ellipse isn’t clipped; mask padding kept as belt-and-braces
- Draft stats: value `0` renders as “—” (never “0+”); real values still count up
- Primary buttons: ink focus ring on paper, paper ring on dark sections
- WhatsApp FAB: 52×52 icon-only circle (SVG), safe-area, hidden while menu open; hero CTAs clear it on mobile
- Testimonials: `behavior: 'auto'` under reduced motion; counters reset to final on cleanup

## Phase 2.6 — UI polish from 2.5 browser review (2 Dec 2026)

- Hero: grid cols so H1+CTAs stay above the fold; desktop H1 `clamp(3rem, 7vw, 7.5rem)`
- Button roll: fixed one-line height so duplicate labels no longer show
- Services: dim starts at `top 55%`; body/includes use `--color-on-ink` (≥4.5:1)
- Process: vertically centred pin, larger numbers, `min(40vw, 520px)` panels, trailing gutter, progress under panels
- Final CTA: centred ellipse path around “project”
- Hero shapes: crisp edges; soft only via shadow + inner gradient (no blur)

## Phase 2.5b — Signature UI & motion (finish) (2 Dec 2026)

Items 5–9 + acceptance.

- Services (item 5): outlined giant numbers, h2 titles, mono bullets, stronger contrast, desktop hover lift / icon rotate / Explore arrow
- Process (M18): desktop pinned horizontal scroll + progress bar; mobile vertical list with accent dots
- Micro-interactions (M19): button text roll, link underline draw, nav accent dot
- Footer (M20): giant wordmark char rise + year / Since line
- Texture (item 9): fixed film-grain on paper; hidden during ink bg-morph
- Spec §7 already lists M14–M20 (from 2.5a)

## Phase 2.5a — Signature UI & motion (partial) (2 Dec 2026)

Step 0 blockers + items 1–4 only (items 5–9 deferred).

- Step 0: mobile menu Close stays visible above overlay; WhatsApp FAB hides while menu open; Final CTA ellipse encloses “project” behind glyphs
- Hero (M14): `display-xl` layout, `HeroShapes` clay trio (intro / float / parallax / scrub), scroll cue
- Velocity marquee (M15) between hero and selected work
- Selected work (M16): featured full-width first card, clip-path + scale reveal, image parallax, cursor pill grows from 0
- Background morph (M17) on Services + Final CTA
- Spec §7: appended M14–M20

## Phase 2 — Home sections 6–10 (2 Dec 2026)

- Numbers (M7): `StatCounter` with count-up; drafts show unverified stats + DRAFT badge; hidden in prod if none verified
- Testimonials: CSS scroll-snap carousel + prev/next, keyboard; drafts with DRAFT badge; hide if &lt; 3 verified
- About teaser: placeholder image + story + link to `/about/`
- Final CTA: display headline with M13 circle around “project”, magnetic button, WhatsApp link
- Footer contact: verified already matches live-site answers (no change)
- Full Phase 2 home section list complete; builds clean both draft modes

## Phase 2.1 — Code review fixes (2 Dec 2026)

- Hero SplitText: return tween from `onSplit`, underline draws once, `.hero-line-mask` padding for descenders
- Magnetic buttons: remove `transform` from CSS transitions
- Services: CSS sticky stack + GSAP scrub scale/dim only (no pin)
- HeroVisual: always-visible poster LCP; video fades in on `playing`; no autoplay under reduced motion

## Phase 2 (partial) — Home §§3–5 (2 Dec 2026)

- Clients marquee (M8): `LogoMarquee`, CSS infinite loop, drafts LOGO boxes, hide if < 6 verified
- Services stack (M5): `ServiceStack` dark section, ScrollTrigger pin + scale 0.95 ≥1024px; plain list below
- Process (M6): `ProcessSteps` 5 steps; desktop DrawSVG scrub line; mobile vertical static line
- Builds clean with/without `PUBLIC_INCLUDE_DRAFTS=true`

## Phase 2 (partial) — Step 0 + Home Hero + Selected work (2 Dec 2026)

Scoped delivery per Cursor: Step 0 fixes, then Home sections 1–2 only.

### Step 0
- Applied OPEN_QUESTIONS answers: services `key` / `seoTitle?` / `seoDescription?` / `icon`; drafts flag + DRAFT badge; contact details from live site; `engines: ">=22.12.0"`
- JetBrains Mono → `--font-mono` + `SectionLabel.astro`
- Motion architecture: `gsap.ts` (ScrollTrigger, SplitText, DrawSVG once); feature modules; single `matchMedia`; no `astro:page-load` / no global ScrollTrigger kills
- No-flash `.js` class + 1.5s visibility safety net
- Home header `fixed` when `transparentOverHero`; hero padded by header height

### Home §1–2
- Hero: option A H1, M13 underline on “enjoy”, CTAs (magnetic primary), meta row, `HeroVisual` poster (AVIF/WebP via `astro:assets`)
- Selected work: SectionLabel, alternating `ProjectCard`, M4 cursor pill, M2 heading reveal; hidden when no publishable featured work
- Motions active: M1, M2, M4, M9, M11, M13 (+ Lenis bootstrap)

## Phase 1 — Foundation (2 Dec 2026)

Scaffolded the Astro static site in the repo root and wired the design-system / layout foundation.

- Astro 7 (static, `trailingSlash: 'always'`), TypeScript strict, `.nvmrc` → Node 22
- Tailwind CSS v4 via `@tailwindcss/vite`; tokens in `src/styles/tokens.css` mapped with `@theme inline` in `global.css`
- Self-hosted Latin fonts: Bricolage Grotesque + Manrope (`font-display: swap`), display font preloaded
- Components: `SEO`, `Header`, `MobileMenu`, `Footer`, `Container`, `Section`, `Button`, `WhatsAppButton`; layout: `BaseLayout`
- Site config: `src/data/site.ts`; content collections + publish helpers
- All sitemap routes + `@astrojs/sitemap`
- Motion bootstrap + skip link / focus / reduced-motion CSS
