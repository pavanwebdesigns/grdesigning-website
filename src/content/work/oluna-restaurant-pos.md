---
title: O'Luna Restaurant POS
client: O'Luna / O'Sole
year: 2025
industry: Restaurants
services:
  - apps
  - ui-ux
summary: >-
  Restaurant operations suite for Waiter (floor view, menu & order, cart,
  confirmation, table actions), Kitchen Display (queue, order detail, history),
  and Admin (overview, menu, staff roster, financial report, branch settings).
  Two branches (O'Luna, O'Sole), staff PIN login, waiter → kitchen live sync.
  Local client-presentation demo. [CONFIRM year] [CONFIRM whether real client
  pitch or internal concept]
cover: ./placeholder-work-1.png
coverColor: '#2c4a3e'
gallery: []
challenge: >-
  Restaurant floor, kitchen and back-office were split across paper tickets and
  ad-hoc chats. Staff needed one flow from table → kitchen → admin, across two
  branches, without inventing a second product for each role.
approach: >-
  Custom UI (HTML + Tailwind + JS) with role-specific apps that share a local
  store: Waiter floor and ordering, Kitchen Display queue, and Admin reporting
  (ApexCharts / Plotly). Staff pick a profile, enter a demo PIN, and start a
  shift before working the floor.
featured: true
order: 9
permissionConfirmed: false
type: client
role: '[CONFIRM role — design & development vs concept demo]'
stack:
  - HTML
  - Tailwind CSS
  - JavaScript
  - ApexCharts / Plotly
status: concept
tier: featured
build: custom
showcase:
  frame: laptop
  screenshot: ../../assets/work/oluna-restaurant-pos/desktop-1440-fold.webp
  cards:
    - title: Waiter → Kitchen live sync
      body: Orders leave the floor and land on the KDS queue.
      icon: bolt
      position: tl
    - title: Floor view with table status
      body: See open tables and act from one waiter screen.
      icon: grid
      visual: chips
      items:
        - Open
        - Seated
        - Bill
      position: tr
    - title: Kitchen Display queue
      body: Tickets progress from new to ready without paper.
      icon: list
      visual: bars
      position: bl
    - title: Multi-branch financials
      body: Admin report across O'Luna and O'Sole branches.
      icon: rupee
      visual: stat
      value: Demo data
      position: br
---

Client demo — not a live production URL. Screenshots use demo staff PIN only; never capture real personal data. Keep `permissionConfirmed: false` until Pavan confirms client vs concept and permission to show.
