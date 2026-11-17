---
title: Biz Metrics
summary: Health checks for shops and restaurants that find profit leaks and fraud signals, and turn them into a branded client report.
kind: Data · Analytics
filters: [data, small-business]
order: 6
featured: false
client: Own analytics product for retail and restaurant clients
role: Analytics design and build
period: 2026
status: Both editions built; report screens coming soon.
stack: [Python, pandas, scikit-learn, Jupyter, HTML and PDF reports]
outcomes:
  - Cleans messy sales, stock and staff files into one standard model
  - Finds where money leaks, which items lose money and which cashiers stand out
  - Ends in a weighted health score and a short list of what to fix first
  - Produces a branded report a business owner can read in minutes
diagram: analytics
links:
  - label: Retail edition on GitHub
    href: https://github.com/anyonaZ/biz_metrics_for_retailers
  - label: Restaurant edition on GitHub
    href: https://github.com/anyonaZ/biz_metrics_engine_for_restaurants
---

## The problem

A shop or restaurant can look busy and still lose money. Owners collect data every day, in sales exports, stock sheets, purchase logs and staff records, but rarely turn it into answers: where is money leaking, which products make money, and what should we fix first?

## What we built

Two editions of the same engine, each a series of steps from raw files to a report.

**Retail edition**, for supermarkets, wholesalers and large stores:

- reads raw files and maps messy columns to standard names
- measures sales, margin and stock health by category, branch, product and brand
- flags shrinkage, suspicious stock adjustments, cashier anomalies, refund patterns and pricing risk
- forecasts sales

**Restaurant edition:**

- looks for leakage: unusual discounts, voids and missing payments
- finds cashier outliers
- compares stock movement with sales
- sorts the menu into stars, plow horses, puzzles and dogs: the classic menu-engineering grid of popularity against profit

Both end the same way: a weighted health score, recommendations ranked by what matters most, and a branded client report in HTML and PDF.

## Why it matters

The goal is diagnosis and action, not more charts. A report that says *these three things are costing you money this month, fix them in this order* is something an owner can act on the same week.
