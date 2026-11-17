---
title: Field-sales CRM
summary: Accounts, KYC, credit products and a disbursement ledger for a payments company's field sales teams.
kind: Fintech · CRM
filters: [fintech, web]
order: 2
featured: true
client: A Kenyan payments company (name withheld)
role: Design and full-stack build, self-hosting set-up
period: 2026
status: Built for self-hosting on the client's own server.
stack: [Next.js 15, React 19, PostgreSQL 16, Drizzle ORM, Tailwind CSS, Argon2id, Leaflet and OpenStreetMap, Docker Compose, Caddy]
outcomes:
  - Four roles (Admin, Team Leader, Business Development Officer, Agent), every access rule covered by tests
  - One ledger for every disbursement, with full reversal history
  - Weekly targets, leaderboards and reports that roll up from agent to team
  - Installable on phones; a half-filled form survives a lost signal
card:
  src: ../../assets/cases/field-crm/home-phone.png
  alt: CRM home screen for a sales officer, on a phone
hero:
  src: ../../assets/cases/field-crm/reports.png
  alt: Reports page with money disbursed by product, new and existing business, and totals by team
  frame: desktop
gallery:
  - src: ../../assets/cases/field-crm/leaderboard.png
    alt: Leaderboard of sales officers by new business, with conversion rates
    caption: Leaderboard. New business is kept apart from existing accounts.
    frame: desktop
  - src: ../../assets/cases/field-crm/verify-queue.png
    alt: Admin home with merchants and individuals waiting to be verified
    caption: Admins verify merchants and individuals before they go live.
    frame: desktop
  - src: ../../assets/cases/field-crm/home-phone.png
    alt: Sales officer home with follow-ups due, accounts and weekly targets
    caption: A sales officer's day, on the phone.
    frame: phone
  - src: ../../assets/cases/field-crm/accounts-phone.png
    alt: Accounts list filtered by type and status
    caption: Accounts by type and status.
    frame: phone
  - src: ../../assets/cases/field-crm/follow-ups-phone.png
    alt: Follow-ups grouped into overdue, today, coming up and done
    caption: Follow-ups, so no lead goes cold.
    frame: phone
note: Screens show invented people and businesses. The client's name and logo have been removed.
---

## The problem

A payments company's field teams sell credit products to four kinds of customer: schools, companies, merchants and individuals. Each product has its own sales stages, each customer needs documents checked before it goes live, and managers need to see who is bringing in new business and who is servicing old accounts.

## What we built

A customer relationship system designed for use on a phone, in the field.

- **Accounts:** registered with a GPS location and an automatic street address. Admins can add companies and merchants from the office.
- **Pipeline:** a sales pipeline for each of three products: school-fee financing, salary advances and short-term merchant credit.
- **Follow-ups:** activities and scheduled follow-ups, so no lead goes cold.
- **Verification:** KYC documents are stored for merchants, and admins verify merchants and individuals before they become active.
- **Credit tracking:** limits, draws and cycles are read from the client's payment-account statements.
- **Money:** one disbursement ledger for all products, with full reversal history. A shared company account splits approved disbursements between officers.
- **Performance:** leaderboards that separate new business from existing accounts, weekly targets for officers and agents, and reports by person and team with CSV export.
- **Bulk upload:** merchant and individual accounts from Excel or CSV. Individual accounts not activated within 30 days are removed automatically.

## How it is built

Next.js 15 and PostgreSQL 16 with Drizzle, self-hosted with Docker Compose and Caddy. Every component is free and open source, with no third-party backend. The four roles, Admin, Team Leader, Business Development Officer and Agent, are defined in one place and covered by unit tests. Passwords are hashed with Argon2id.
