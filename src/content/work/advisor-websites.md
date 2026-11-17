---
title: Lead-generation websites
summary: Fast websites for financial and insurance advisors, with spam-protected quote forms and email alerts.
kind: Web · Lead generation
filters: [web]
order: 8
featured: true
client: Financial and insurance advisors
role: Design and build
period: 2026
status: Two sites built; one is a reusable template.
stack: [Astro, Tailwind CSS, Cloudflare, Cloudflare Turnstile, Resend, Zod]
outcomes:
  - Pages load fast on phones because they are plain HTML, with no heavy scripts
  - Quote and contact forms are checked, protected from spam and emailed straight to the advisor
  - A commented template that can be rebranded for insurance, consulting or law firms
card:
  src: ../../assets/cases/advisor-websites/phoenix-phone.png
  alt: Phoenix Finance website home page, on a phone
hero:
  src: ../../assets/cases/advisor-websites/phoenix-home.png
  alt: Phoenix Finance home page with the headline Build your future with clarity, confidence, and disciplined financial planning
  frame: desktop
gallery:
  - src: ../../assets/cases/advisor-websites/phoenix-services.png
    alt: Phoenix Finance services page
    caption: Services, each with its own page.
    frame: desktop
  - src: ../../assets/cases/advisor-websites/advisor-home.png
    alt: Insurance advisory website home page with a quote button and reasons to choose the agency
    caption: An insurance advisor's site built to bring in quote requests.
    frame: desktop
  - src: ../../assets/cases/advisor-websites/phoenix-phone.png
    alt: Phoenix Finance home page on a phone
    caption: Designed for phones first.
    frame: phone
  - src: ../../assets/cases/advisor-websites/advisor-phone.png
    alt: Insurance advisory home page on a phone
    caption: The insurance site on a phone.
    frame: phone
links:
  - label: Phoenix template on GitHub
    href: https://github.com/anyonaZ/phoenix-finance-agency-website
---

## The problem

Advisors win clients on trust and speed. A slow, generic website, or a contact form that fills up with spam, loses the enquiry before the first call.

## What we built

Two websites for financial and insurance advisors.

- **A lead-generation site** for an insurance advisory. It has pages for every service, a quote request and a contact form. Forms are validated, protected from spam with Cloudflare Turnstile, and send an email alert through Resend.
- **The Phoenix Finance template.** A reusable site for financial advisors with services, testimonials, FAQ and contact pages, written with plenty of comments so it can be rebranded quickly for insurance agencies, consultancies or law firms.

## How they are built

Both are built with Astro, which sends plain HTML and only the scripts a page needs, so pages appear quickly on mid-range phones and mobile data. Both are hosted on Cloudflare.
