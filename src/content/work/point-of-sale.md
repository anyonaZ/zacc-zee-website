---
title: Point of sale
summary: A desktop till for a small business that prints receipts on a thermal printer and records every sale for later analysis.
kind: Small business · Desktop
filters: [small-business]
order: 7
featured: false
client: Small business, on a Linux computer
role: Design and build
period: 2026
status: Working.
stack: [Python, Tkinter, ESC/POS thermal printing, CSV records]
outcomes:
  - Cashiers pick items, build a cart and print a receipt in a few taps
  - Every sale and every line item is saved with a running receipt number
  - Sales records are ready for analysis, for example with Biz Metrics
hero:
  src: ../../assets/cases/point-of-sale/till.png
  alt: Point-of-sale screen with cashier selection, sales totals, an item picker and a cart of three items
  frame: desktop
links:
  - label: On GitHub
    href: https://github.com/anyonaZ/Python_POS
note: The screen shows demo items and a demo cashier.
---

## The problem

A small business needed a simple till on a Linux computer: pick items fast, print a proper receipt, and keep a record of every sale, without paying for a cloud point-of-sale subscription.

## What we built

A desktop app with a cashier selector, a live sales summary for today and all time, an item picker by category, product and variant, and a cart where quantities and notes can be changed before checkout. Choosing a payment method and pressing *Checkout & Print* prints the receipt on a USB thermal printer using the ESC/POS standard.

Every sale is written to CSV files, one for receipts and one for line items, with a running receipt number. The records are ready for analysis without any export step.
