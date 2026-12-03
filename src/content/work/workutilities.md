---
title: WorkUtilities.com
client: GR Designing
year: 2025
industry: Productivity / Online tools
services:
  - web
  - apps
summary: >-
  131 free online tools for everyday work — PDF, image, finance and developer
  tools — for users in India and the US.
cover: ./placeholder-work-1.png
coverColor: '#2a3f5f'
gallery: []
challenge: >-
  People handle personal documents (ID photos, PDFs, salary details) on tool
  sites they don't trust. We wanted tools that are fast, private where possible,
  and correct for both ₹ and $ users.
approach: >-
  Most tools run entirely in the browser — including AI background removal and
  PDF merge/split/watermark — so files never leave the device. Heavier jobs
  (like PDF-to-Word) go to a separate PDF service and are deleted after
  processing. India-specific tools (Aadhaar/PAN/passport photo sizes, CTC and
  EMI calculators) sit alongside US calculators. The site works offline as a PWA
  and calculators are covered by automated tests.
outcome: >-
  131 tools live, with each tool clearly marked as in-browser or
  server-processed. [CONFIRM after the privacy-label fix is live]
results:
  - label: Free tools
    value: '131'
featured: true
order: 3
permissionConfirmed: true
type: product
role: Product design & development
stack:
  - Next.js
  - onnxruntime-web
  - pdf-lib
  - pdf.js
  - Ghostscript WASM
  - Railway PDF service
  - PWA
  - Jest
status: live
liveUrl: https://workutilities.com
showcase:
  frame: browser
  screenshot: ../../assets/work/workutilities/desktop-1440-fold.webp
  url: https://workutilities.com
  cards:
    - title: Runs in your browser
      body: Most files never leave your device.
      icon: lock
      visual: toggle
      value: Private ✓
      position: tl
      hotspot: { x: 45, y: 37 }
    - title: 131 free tools
      body: PDF, image, finance and developer tools.
      icon: grid
      visual: stat
      value: '131'
      position: tr
    - title: AI background removal
      body: Runs on-device, no upload.
      icon: sparkle
      visual: toggle
      value: Before/After
      position: bl
    - title: India + US ready
      body: ₹ and $ calculators side by side.
      icon: globe
      visual: chips
      items:
        - ₹ CTC
        - ₹ EMI
        - $ Paycheck
        - $ Mortgage
      position: br
      hotspot: { x: 50, y: 50 }
    - title: Works offline
      body: Installable PWA with a service worker.
      icon: wifi-off
      visual: progress
      value: Cached ✓
      position: r
---

Do not add a live link until the privacy-label fix is confirmed live ([CONFIRM] in outcome).
