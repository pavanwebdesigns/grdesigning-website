# Case study copy — DRAFT v1 (Claude, 2 Dec 2026)

Written only from facts Pavan has stated or that are visible in the repos/live sites. Anything marked [CONFIRM] must be checked by Pavan before publishing. No invented numbers, quotes or client names.

---

## 1. SchoolDesk ERP — Our product · Apps & Portals, UI/UX · Pilot
**Summary:** A school administration ERP for small schools and preschools — admissions & enquiries, fees, attendance, parents and analytics in one place.
**Challenge:** Small schools run admissions, fee follow-ups and attendance across registers, spreadsheets and WhatsApp. Owners can't see at a glance who has paid, who is absent or which enquiry needs a call back.
**Approach:** We started with what small schools need most and built those modules deeply instead of shipping every module half-done. Every screen was designed around the school office's daily routine. Student data can be imported from a file instead of typed in. It runs as a hosted product on the school's own admin domain, so the school never deals with servers.
**Outcome:** Running as a pilot with a Hyderabad preschool. [CONFIRM: pilot status, modules live today, and whether the school can be named]
**Facts:** Role: Product design & development · Status: Pilot · Year: 2026 [CONFIRM] · Stack: [CONFIRM]

## 2. Little Daffodils Preschool — Client (via GR Designing) · Websites · Live [CONFIRM]
**Summary:** A website for a preschool with five branches across Hyderabad, where every branch has its own mini-site.
**Challenge:** Parents search for the branch near them, so one generic page per school wasn't enough. The school wanted each of its five branches to have its own home and inner pages, without five separate websites to maintain.
**Approach:** We customised a children's-education HTML theme and built a small build system: one set of templates plus a data file per branch generates every branch mini-site as fast, SEO-friendly static pages. A branch picker helps first-time visitors land on the right branch. Every push to GitHub deploys automatically.
**Outcome:** One codebase now powers five branch sites; adding a branch means adding a data file, not building a new site. [CONFIRM: live date]
**Facts:** Role: Theme customisation, build system & development · Branches: 5 · Stack: HTML5 theme, static build script, GitHub → Hostinger auto-deploy

## 3. WorkUtilities.com — Our product · Websites, Apps · Live
**Summary:** 131 free online tools for everyday work — PDF, image, finance and developer tools — for users in India and the US.
**Challenge:** People handle personal documents (ID photos, PDFs, salary details) on tool sites they don't trust. We wanted tools that are fast, private where possible, and correct for both ₹ and $ users.
**Approach:** Most tools run entirely in the browser — including AI background removal and PDF merge/split/watermark — so files never leave the device. Heavier jobs (like PDF-to-Word) go to a separate PDF service and are deleted after processing. India-specific tools (Aadhaar/PAN/passport photo sizes, CTC and EMI calculators) sit alongside US calculators. The site works offline as a PWA and calculators are covered by automated tests.
**Outcome:** 131 tools live, with each tool clearly marked as in-browser or server-processed. [CONFIRM after the privacy-label fix is live]
**Facts:** Role: Product design & development · Tools: 131 · Stack: Next.js, onnxruntime-web, pdf-lib, pdf.js, Ghostscript WASM, Railway PDF service, PWA, Jest

## 4. Little Intellects — Client · Websites · Live
**Summary:** A new website for a two-branch preschool in Hyderabad, with a blog for search visibility and a franchise enquiry page.
**Challenge:** The school had outgrown its previous site. It needed both branches presented clearly, a way to attract parents through search, and a page to capture franchise enquiries.
**Approach:** We customised a children's-education HTML theme, wrote the first version of the content, and presented both branches without a single fixed address. We added a blog for SEO and a franchise enquiry page, and we look after the site through monthly maintenance so content keeps growing.
**Outcome:** Live on littleintellects.in, with ongoing blog and content updates. [CONFIRM: any enquiry or traffic numbers + a 1–2 line quote from Naveen]
**Facts:** Role: Theme customisation & development · Branches: 2 · Stack: HTML5 theme, GitHub → Hostinger auto-deploy

## 5. PlayHubPlace.com — Our product · Websites · Live
**Summary:** A free browser-games platform with around 20 categories and curated collections — no downloads, no sign-up.
**Challenge:** Browser-game sites are often slow, cluttered and full of pop-ups. We wanted a clean, fast catalogue that works well on phones.
**Approach:** We built the platform — catalogue, categories, collections, game pages, SEO and performance — on top of a partner game feed, with automatic deploys from GitHub.
**Outcome:** Live catalogue across ~20 categories. [CONFIRM: monthly visitors from GA4 before adding any number]
**Facts:** Role: Design & development · Note: games come from a partner feed; we built the platform · Stack: React, Vite, Tailwind [CONFIRM current stack]

## 6. NeuralNext — Client (past work) · Websites
**Summary:** A marketing website for an enterprise AI-solutions company, with seven solution pages, a blog and a team page.
**Challenge:** [CONFIRM — what the client needed and what existed before]
**Approach:** Built in Next.js with a dedicated page for each solution area (Document, Customer Service, Healthcare, Fintech, Legal, Compliance & Risk, Intelligent Operations), a blog, team page and a contact form backed by an API route. [CONFIRM: design by you or the client?]
**Outcome:** [CONFIRM]
**Facts:** Role: Development [CONFIRM] · Year: [CONFIRM] · Stack: Next.js 13, React, Redux

---

## Trust signals we can truthfully create now (no Kiran content needed)
- Founders block: Kiran — UI/UX & product designer, 15 years [CONFIRM wording with Kiran]; Pavan — UI/UX designer & full-stack developer, 8+ years. Code-built monogram avatars until real photos.
- "What you always get" list: clear written quote, weekly progress updates, you own your domain and content, handover notes, post-launch support period [CONFIRM each with Kiran — only list what you will really do].
- Real numbers from our own work only: 131 tools (WorkUtilities), 5-branch site system (Little Daffodils), 2-branch site (Little Intellects).
- Business details: office address, phone, email, WhatsApp (already on site); add GST / registration only if real.
- Google Business Profile: create/claim it and link the REAL rating once reviews exist.

## Never (even as "temporary" on the live site)
Invented testimonials, made-up client logos, fake review stars/counts, invented project or client numbers. On staging they may exist only as clearly marked DRAFT placeholders.
