# Final site copy — replaces every PLACEHOLDER (Claude, 3 Dec 2026)

Source of facts: the current grdesigning.com (© 2014, Begumpet address, services list), Pavan (8+ yrs UI/UX + full-stack), docs/CASE_STUDIES.md. Anything not provable is in the **Open answers** list at the bottom — those are the ONLY items that may still show a `[CONFIRM]` marker on staging.

## Global (src/data/site.ts)
- foundingYear: **2014** (current grdesigning.com footer says "© GR DESIGNING 2014") — Open answer A1.
- hours: "Mon–Sat, 10:00 am – 7:00 pm IST" — Open answer A2.
- responseTime: "We reply within one working day."
- Latitude/longitude: geocode the Begumpet address (Gumidelli Commercial Complex, Old Airport Road) — use the public map pin, 4 decimals.
- Social links: only Facebook is known (facebook.com/GRDESIGNING, from the current site) — show only active links; hide the rest (no empty icons).

## Home (src/data/home.ts)
- Process:
  - Discover — "We start with a call and your goals: who the site or app is for, what it must do, and what success looks like."
  - Define — "You get a written scope, timeline and quote before any design starts."
  - Design — "Wireframes, then full designs you can click through. You review, we refine."
  - Build — "The same team builds it: fast, accessible, and easy for you to update."
  - Launch & Grow — "We launch, hand over everything you own, and stay on for fixes and improvements."
- About teaser: "GR Designing has designed brands, print and websites for Hyderabad businesses since 2014. Today design and engineering sit in one team — so the people who design your product also build it."
- Stats (verified only):
  - Years designing → **12+** (2014 → 2026) — depends on A1.
  - Industries → computed from `src/data/industries.ts` entries that have ≥1 visible project (never typed by hand).
  - Projects delivered / Clients → Open answers A3, A4. Until answered: do not render those two tiles (no 0, no placeholder).
- Client strip (marquee): text wordmarks (no fake logos) of clients whose work entry has `permissionConfirmed: true`; staging shows all client names from work entries with a DRAFT tint. Minimum 6 names to render; otherwise hide the strip.

## About (src/data/about.ts)
- Hero intro: "We design and build websites, apps, portals and CRMs — and the brands behind them — from our studio in Begumpet, Hyderabad."
- **Our story** (3 short paragraphs):
  1. "GR Designing began in 2014 as a branding and design studio in Begumpet — logos, brochures, advertising and websites for Hyderabad businesses."
  2. "As clients' needs moved online, so did the work. In 2026 Kiraann and Pavan brought design and engineering into one team, so the studio now takes a product from first sketch to launch: websites, school ERPs, client portals and CRMs."
  3. "We're still small on purpose. You talk to the people who design and build your product — no hand-offs, no lost intent."
- Milestones (timeline):
  - 2014 — "Studio begins" — "Branding, print and websites for local businesses."
  - 2014–2025 — "Brands & websites" — "Logos, campaigns and sites across education, healthcare, real estate and more."
  - 2026 — "Design + build in one team" — "Kiraann and Pavan join forces; apps, portals and CRMs join the services."
  - 2026 — "SchoolDesk" — "Our own school ERP, piloting with a Hyderabad preschool."
- Principles bodies: use the existing sentences, just drop the "PLACEHOLDER —" prefix (they are true statements of how we work).
- Team (visitor spelling **Kiraann**):
  - Kiraann — "Founder · Design lead" — "Leads brand and product design." — Open answer A5 (title wording).
  - Pavan — "Design & engineering" — "UI/UX designer and full-stack developer, 8+ years building websites and web apps."
  - Bhanu — "UI/UX Designer" — "Designs interfaces and user flows."
  - Illustrated avatars in `src/assets/team/` (kiraann.webp, pavan.webp, bhanu.webp) — no team photo slot.
- "What you always get": keep the 5 items, they stay DRAFT until A6.

## Services (src/content/services/*.md)
- Keep every include list item, drop the "PLACEHOLDER —" prefix — EXCEPT "Mobile apps (cross-platform)" → change to "Installable web apps (PWA)" (that is what we have shipped). Native apps only after A7.
- FAQs (all services):
  - Timeline → "Most websites take 3–6 weeks; apps, portals and CRMs 6–12 weeks, depending on scope. You get a written timeline before we start." — A8.
  - Ownership → "You own your domain, content and the final design and code once the project is paid for." — A9.
  - Hosting/support → "We can host and maintain it for you, or hand it over to your team with notes."
  - Mobile apps → "We build installable web apps (PWA) that work on phones like an app. Native app needs are scoped case by case."
- Service page body (one paragraph each):
  - UI/UX: "Research, wireframes and interface design for websites and apps — tested with real tasks before anything is built."
  - Websites: "Fast, SEO-friendly websites for businesses, schools and clinics — designed in-house and built to be easy to update."
  - Apps, Portals & CRM: "Custom web apps, client portals, school ERPs and CRMs — designed and built by the same team, with your data kept under your control."
  - Branding: "Logos, brand guidelines and launch material — the studio's original craft since 2014."

## Contact / Start a project
- Response line: "We reply within one working day."

## Privacy page
Write a plain, short privacy policy (no PLACEHOLDER label): what the forms collect (name, email/phone, business, message, budget/timeline if given), why (to reply and quote), who receives it (the GR Designing team by email), retention (enquiries kept up to 24 months, then deleted), no selling or sharing, analytics (GA4, anonymised, production only), contact info@grdesigning.com for access/deletion. Date: "Last updated: December 2026".

## Testimonials
Remove the 3 placeholder testimonial files from the build (move to docs/parked-work/). The testimonials section renders only when ≥1 real testimonial exists. Real ones come from A10.

## Blog
Draft posts stay drafts (not in production). Their placeholders are allowed on staging only.

---
## Open answers (Pavan/Kiraann) — the only allowed [CONFIRM] items
- A1 Founding year — is it 2014? (current site footer says © 2014)
- A2 Office hours
- A3 Projects delivered (Pavan's count + Kiraann's count, rounded DOWN, e.g. 150+). The current grdesigning.com says "3321 projects / 1323 clients" — Kiraann: are those real?
- A4 Clients count (same method)
- A5 Kiraann's title wording
- A6 "What you always get" — Kiraann agrees with all 5?
- A7 Do we offer native mobile apps?
- A8 Typical timelines OK?
- A9 Ownership after payment — agreed?
- A10 One-line testimonial from Naveen (Little Intellects) and any other happy client
- A11 Production host: which mailbox can send website emails (e.g. noreply@grdesigning.com on Kiraann's hosting) and does PHP mail() work there?
