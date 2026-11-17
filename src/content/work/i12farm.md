---
title: i12farm
summary: Every Kenyan farm on a map, with M-Pesa checkout, held payments and payouts to farmers.
kind: Agritech · Marketplace
filters: [agritech, fintech, web]
order: 1
featured: true
client: Own product, preparing a five-county pilot
role: Product, design and full-stack build
period: 2026
status: Phases 0 to 4 built. Payments run in test mode until the payment account goes live.
stack: [Next.js, React, PostgreSQL + PostGIS, Google Maps and MapLibre, M-Pesa through Pesi Pay, English and Kiswahili]
outcomes:
  - A map of farms, produce, livestock, vets and training, searchable in English and Kiswahili
  - Buyers pay by M-Pesa; the money is held until they confirm receipt, then paid out to the farmer
  - "No paid backend service: its own sign-in, sessions and photo storage on plain PostgreSQL"
  - Every action recorded with time and county, the data partners need for county insights
card:
  src: ../../assets/cases/i12farm/prices-phone.png
  alt: i12farm market prices by county, on a phone
hero:
  src: ../../assets/cases/i12farm/explore-map.png
  alt: i12farm Explore page with farm cards beside a map of Kenya showing clusters of farms
  frame: desktop
gallery:
  - src: ../../assets/cases/i12farm/explore-map-nairobi.png
    alt: Explore page zoomed into north-east Nairobi with three farms listed
    caption: Explore. Farms beside the map; hover a farm to light its pin.
    frame: desktop
  - src: ../../assets/cases/i12farm/prices-phone.png
    alt: Weekly median prices for eggs, milk and honey with 12-week trend lines
    caption: Market prices. Weekly median per product and county.
    frame: phone
  - src: ../../assets/cases/i12farm/my-farm-phone.png
    alt: Field agent screen showing 36 of 100 pilot farms enrolled
    caption: Field agents enrol farmers and track the pilot target.
    frame: phone
  - src: ../../assets/cases/i12farm/orders-phone.png
    alt: List of completed orders with amounts in Kenya shillings
    caption: Orders for a farm, from payment to completion.
    frame: phone
  - src: ../../assets/cases/i12farm/vets-phone.png
    alt: Vets page with a button to request a vet and a list of vet services
    caption: Vet requests reach every vet service in the county.
    frame: phone
  - src: ../../assets/cases/i12farm/county-insights.png
    alt: County insights with farms on the map, orders paid, buyer contacts and most searched products
    caption: County insights for partners, in aggregates only.
    frame: desktop
  - src: ../../assets/cases/i12farm/admin-money.png
    alt: Admin money tab with paid orders, commission and payouts due to farms
    caption: Admin. Commission, held money and payouts due.
    frame: desktop
note: Screens show the demo farms that ship with the app.
---

## The problem

Small farms in Kenya are hard to find. A buyer looking for eggs, a dairy goat or a vet nearby has few ways to see who sells what, at what price, or whether they can be trusted. Farmers, in turn, have no shop window and no safe way to take payment from a stranger.

## What we built

A mobile-first web app, installable on Android from Chrome, that puts every farm on a map.

- **Explore:** a full-screen map with clustered pins, categories, a county picker and search in English and Kiswahili.
- **Farm pages:** photos, a verified badge, reviews, products with an *Add to cart* button, and Call, WhatsApp, Directions and Share. Every tap is recorded.
- **Pin your farm:** a six-step wizard. Photos are shrunk on the phone before upload, so it works on mobile data. Field agents can enrol farmers who have no account; the farmer later claims the farm with an 8-digit code, so no SMS is needed.
- **Orders and bookings:** a one-farm cart, pickup or delivery, and an M-Pesa prompt sent through Pesi Pay. Training and farm tours are booked the same way.
- **Money:** the buyer's payment is held until they confirm receipt. A 10% commission is kept with each order, and payouts go out in batches an admin approves.
- **Vets, prices and insights:** vet requests reach every vet service in the county; public weekly prices by county; and county insights for government and NGO partners, shown only in aggregates.

## How it is built

Next.js and plain PostgreSQL with PostGIS, with no vendor backend. Sign-in, sessions and photo storage are the app's own. Maps use Google Maps when a key is set, fall back to free MapLibre tiles, and to Leaflet on phones without WebGL. Money moves through an append-only ledger, so nothing is ever overwritten. A production build refuses simulated payments unless demo mode is switched on deliberately.

## Where it stands

Phases 0 to 4 are built, with a hardening pass. The pilot covers Homa Bay, Migori, Kisumu, Kiambu and Nairobi, with a first target of 100 farms enrolled by field agents.
