---
title: Stock Analyzer
client: GR Designing
year: 2026
industry: Fintech
services:
  - apps
  - ui-ux
summary: >-
  A private market-data dashboard: live prices, an indicator-based scoring
  engine and a screener, built as a fast installable web app. Built over about
  three months (52 commits).
cover: ../../assets/work/stock-analyzer/analyze-nova-desktop.webp
coverColor: '#1a2f3a'
gallery:
  - ../../assets/work/stock-analyzer/analyze-nova-desktop.webp
  - ../../assets/work/stock-analyzer/screener-desktop.webp
  - ../../assets/work/stock-analyzer/screener-breakouts-desktop.webp
  - ../../assets/work/stock-analyzer/dashboard-desktop.webp
challenge: >-
  Pavan wanted one private place to test a swing-trading scoring idea on the
  Nifty 50 — live prices, a transparent score and a screener — and to measure it
  honestly with paper trades and backtests before risking real money.
approach: >-
  We built a React + Vite web app with a Node/Express API: WebSocket live prices
  over a Nifty 50 universe, an indicator score with per-signal breakdown,
  screener views for breakouts and mean reversion, plus backtest/optimiser,
  trade journal, AI weekly review, push notifications, PDF reports and an
  installable PWA.
featured: true
order: 8
permissionConfirmed: true
type: product
role: Product design & development
stack:
  - React 18
  - Vite
  - Tailwind CSS
  - Recharts
  - Node/Express
status: private
tier: featured
build: custom
showcase:
  frame: browser
  screenshot: ../../assets/work/stock-analyzer/analyze-nova-desktop.webp
  cards:
    - title: Live prices over WebSocket
      body: Streaming quotes for the tracked universe.
      icon: bolt
      position: tl
    - title: Score breakdown per stock
      body: Indicator score with each input visible.
      icon: list
      visual: bars
      position: tr
    - title: Screener — breakouts & mean reversion
      body: Two views for scanning the universe.
      icon: search
      position: bl
    - title: Installable web app (PWA)
      body: Fast to open again from the home screen.
      icon: phone
      position: br
---

Demo data shown. This is a private analysis tool, not investment advice.
