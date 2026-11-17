---
title: HYPOLAB
summary: An idea-first research workbench that runs on a laptop and, through the same Python engine, as an Android tablet app.
kind: AI and agents · Mobile
filters: [ai, mobile]
order: 5
featured: true
client: Own research tooling
role: Product design, full build, Android packaging and CI
period: 2026
status: Version 1.17 in daily use on the laptop and the tablet.
stack: [Python, Starlette, Chaquopy, Kotlin WebView, GitHub Actions, marimo (first version)]
outcomes:
  - Starts from a written hypothesis instead of brute-force searching
  - Blocks weak ideas before they cost a test, and refuses to call anything ready until it passes robustness checks
  - A practice mode with a synthetic market, so the whole loop can be learned safely
  - The same code and pages on the laptop and the tablet; CI builds the signed Android app
card:
  src: ../../assets/cases/hypolab/cards-tablet.jpg
  alt: HYPOLAB idea cards on an Android tablet
hero:
  src: ../../assets/cases/hypolab/cards.png
  alt: HYPOLAB Cards page with ranked research ideas and their explanations
  frame: desktop
gallery:
  - src: ../../assets/cases/hypolab/week.png
    alt: Week page with goals for the quarter and this week's plan
    caption: The week's plan and the quarter's goals.
    frame: desktop
  - src: ../../assets/cases/hypolab/basics.png
    alt: Quant basics course page with a practice expression and backtest button
    caption: A hands-on course built into the app.
    frame: desktop
  - src: ../../assets/cases/hypolab/cards-tablet.jpg
    alt: Idea cards on the tablet
    caption: The same pages on an Android tablet.
    frame: tablet
  - src: ../../assets/cases/hypolab/leads-tablet.jpg
    alt: Leads page on the tablet, suggesting what to test next
    caption: Leads. What the journal suggests testing next.
    frame: tablet
note: Desktop screens are in practice mode, on a synthetic market.
links:
  - label: HYPOLAB on GitHub
    href: https://github.com/anyonaZ/hypolab-android
---

## The problem

Sweeping templates over thousands of data fields finds very little: the measured hit rate was about 0.2%, and most of what looks good is luck. A better research tool should start from an idea worth testing, not from brute force.

## What we built

HYPOLAB starts from an economic hypothesis, binds it to the researcher's real data, checks the expression for mistakes before it costs a test, explains what each result means and the one thing to do next, and will not call anything ready until it has passed robustness and overfitting checks.

- **Ideas:** a weekly plan, quarter goals and a daily cap, a learning loop that reads the journal and suggests what to test next, and collectors that bring in ideas from published research, papers and news.
- **Lab:** testing, diagnosis, robustness checks and a final gate, with every costly action behind a button.
- **Records:** a journal of every test and the lessons learned.

The first version was three marimo apps. Version 1.16 became a web app with thirteen pages that runs only on the device itself.

## On the tablet

The Android app runs the same Python code inside the app with Chaquopy and shows the same pages in a WebView, so the laptop and the tablet never drift apart. GitHub Actions builds and signs the app on every change. A later edition packs a full desktop research workspace into the same kind of app.
