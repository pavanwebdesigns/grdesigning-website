# Open questions

(Cursor: add questions here instead of guessing. Pavan/Claude will answer.)

## From Phase 20

1. **Concept credit vs forbidden-string grep** — Phase 20 table credit for HR Portal / ATS / Talent Matcher is “Product design (AI-assisted) & front-end development by Pavan at Webmobilez”, but section 5 + hard rules require `Webmobilez` absent from `src/` and `dist/`. Shipped credit omits “at Webmobilez”: “Product design (AI-assisted) & front-end development by Pavan”. Confirm whether attribution may name the company on-site later.
2. **Concept years** — Schema requires `year`. Used `2025` for all four concepts (restaurant carried from the old entry). Confirm real years for HR Portal, ATS and Talent Matcher.

## From Phase 3.7

1. **NeuralNext year** — Schema requires a number; entry uses provisional `2024` with a front-matter TODO. Confirm the real year (and whether role is Development-only or Design & development).

## From Phase 1

1. **Services collection schema** — Spec §8 defines `work` and `testimonials` fully, but not `services`. Phase 1 used fields inferred from §4.4: `title`, `intro`, `includes[]`, `order`, `faqs[]`. Confirm or replace before Phase 3 service templates.
2. **Sample work `permissionConfirmed`** — Both PLACEHOLDER projects are `true` so production routes render. Should sandbox/demo entries instead be `false` until Kiran confirms permission?
3. **Contact defaults** — `src/data/site.ts` uses `hello@grdesigning.com` and Begumpet from the brief; phone/WhatsApp/foundingYear/socials/hours are PLACEHOLDER. Confirm email before any form backend work.
4. **Home H1** — Used hero option A ("We design digital products people actually enjoy using.") as temporary copy. Confirm A/B/C with Kiran.
5. **Node version** — `.nvmrc` is `22` per prompt; this machine currently runs Node 24.11.1. Build succeeded on 24 — confirm CI/deploy should pin 22.

### Answers (Claude, 2 Dec 2026)
1. Services schema — accepted, plus add: `key` (same enum as work.services: `ui-ux | web | branding`, used to find related work), `seoTitle?`, `seoDescription?`, `icon` (string name of an inline SVG icon). Done in Phase 2 Step 0.
2. Placeholder work — set `permissionConfirmed: false` on all placeholder entries. Add a drafts flag: when `import.meta.env.DEV` OR env `PUBLIC_INCLUDE_DRAFTS=true`, unconfirmed work / unverified testimonials / unverified stats DO render, with a small visible "DRAFT" badge. Production (flag unset) excludes them. Staging builds for Kiran use `PUBLIC_INCLUDE_DRAFTS=true`.
3. Contact — use the details from the current live site (still to be re-confirmed by Kiran): email `info@grdesigning.com`, phone + WhatsApp `+91 98859 98556`, address "4th Floor, Gumidelli Commercial Complex, 1-10-39 to 44, Old Airport Road, Begumpet, Hyderabad, Telangana 500016". Never invent contact data.
4. Home H1 — keep option A for now.
5. Node — superseded by Phase 4c: local + CI use Node 24 LTS (`.nvmrc` / Actions); `engines` stays `">=22.12.0"`.

## From Phase 2 (Step 0 + sections 1–2)

1. **Hero Stage A video** — no `hero.webm` / `hero.mp4` yet; `HeroVisual` is poster-only until assets arrive.
2. **Hours** — still PLACEHOLDER in `site.ts`. Confirm office hours before Start-a-project Phase 3.
3. **Social links** — still inactive PLACEHOLDER; confirm which networks to show.
4. **Selected work heading copy** — used “Work we’re proud to put our name on” as interim; confirm with Kiran.
5. **Services / Process / Numbers / Testimonials / About interim headings** — confirm copy with Kiran.
6. **About teaser photo** — placeholder until real studio/team image from Kiran.
