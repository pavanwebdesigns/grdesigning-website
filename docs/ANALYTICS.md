# Analytics (GA4)

## Configuration

- **Measurement ID:** supplied only via the GitHub repository **variable** `PUBLIC_GA4_ID` (never hard-coded in source).
- **Production only:** `.github/workflows/deploy-production.yml` passes `PUBLIC_GA4_ID: ${{ vars.PUBLIC_GA4_ID }}`. If the variable is empty, the workflow logs a warning and ships without GA4.
- **Staging:** `src/scripts/analytics.ts` disables all tracking when `PUBLIC_SITE_ENV=staging` or `PUBLIC_GA4_ID` is empty.
- **Loading:** `gtag.js` is injected dynamically after `window.load` + `requestIdleCallback` (4 s timeout fallback) so it never blocks LCP or TBT.

## Tracked events

| Event | Trigger | Parameters | Source |
|---|---|---|---|
| `page_view` | Automatic via `gtag('config', GA_ID, { send_page_view: true })` | Standard GA4 page fields | `src/scripts/analytics.ts` |
| `generate_lead` | Fired **once** per valid form submit — never on validation errors or honeypot hits | `method`: `'endpoint'` \| `'whatsapp'`; `service` (project form) or `form: 'general'` (contact form) | `src/scripts/contact-form.ts`, `src/scripts/enquiry-form.ts` |
| `click_whatsapp` | Click on the floating WhatsApp button (`[data-whatsapp-fab]`) or any `wa.me` / `whatsapp` link | `source`: `'floating'` \| `'link'` | `src/scripts/analytics.ts` |
| `click_call` | Click on any `tel:` link | — | `src/scripts/analytics.ts` |
| `click_email` | Click on any `mailto:` link | — | `src/scripts/analytics.ts` |
| `view_case_study` | Page load on case-study pages with `body[data-case-study]` | `slug` | `src/scripts/analytics.ts` |
| `select_service` | Radio change on `input[name="service"]` in the project form | `service` | `src/scripts/analytics.ts` |
