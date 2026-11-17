# Decisions

The record of what Zacc approved, changed or turned down. Newest first. The plan PDFs in this folder are the detail; this file says which parts of them stand.

## 17 November 2026: plan v2 and the feature addendum

### Plan v2: approved
Everything in [plan v2](2026-11-17_plan-v2.pdf) is approved, with these exceptions:

- **Repository fixes are postponed.** The insurance advisor site's quote page (raw code shows at the top) and the Biz Metrics notebooks (stop at notebook 03, `pd` is not defined) will be fixed later. Until then the advisor case study uses the home and services screens only, and Biz Metrics has no report screenshot.
- **WhatsApp uses the phone number in `contact.yml`** (anyonaZ/zacc-zee-brand). The site reads it from there at build time; the number is not copied into this repository.

Approved as proposed, among others:

- The pyramid concept and all 13 signature ideas.
- On the home hero the gilded capstone is the only gold; the main button there is Verdigris Glow. Elsewhere the main button stays gold.
- The section is called **Writing**.
- Public articles can be written in Markdown files or in a browser editor (Keystatic, open source, GitHub mode).
- The compass door: inside the labyrinth only, phone visitors may be asked for motion and orientation access.
- The Inner Pyramid chambers, purposes and instruments as listed in section 8.

### Feature addendum: free features only
Rule from Zacc: **any feature that costs money is out for now.** Everything must run on free plans. If a free daily limit is reached, the feature switches off for the day instead of creating a bill.

**Kept (free):**

| Public site | Inner Pyramid |
|---|---|
| Project estimator | The Hall of Two Truths (42 seconds of stillness) |
| AI readiness check (report by email through the free email plan) | The living sky over Giza |
| Proposal pages, with an **Accept** button but no deposit payment | The voice of granite (hummed note, analysed on the device) |
| Client portal (free database tier) | The empty coffer |
| Guided demos | Lights of other seekers, built on the free database with polling instead of a paid real-time service |
| Kiswahili (Zacc reviews the translation) | The collective door (a free database counter) |
| The Workshop build log | The muon scanner game |
| Daylight and Quiet modes | Your name in a cartouche |
| Installable site, offline reading | Hidden in the pixels |
| | Keys in the physical world |
| | Scrolls sealed until a date (key released by a free server function) |
| | The pyramid in your room (WebXR, later) |

**Dropped for now (they cost money):**

- **Ask ZaccZee**, the AI assistant: pays per message to an AI provider.
- **The Guardian**, the AI keeper of the pyramid: pays per message to an AI provider. Seekers still get the hints Zacc writes for each chamber, shown without AI.
- **M-Pesa deposits on proposal pages**: payment charges. Clients accept online and pay the usual way.

### Screenshots received from Zacc
Alpha Harness Lean (dashboard, data explorer, research labs, tools, tasks) and the i12farm map view (Kenya and Nairobi). Saved in [`docs/screenshots/from-zacc`](../screenshots/from-zacc). Still wanted: HypoLab on the tablet, and a photo of a printed POS receipt.

### Still open
- **Domain name.** It costs money, so until one is bought the site runs on its free Cloudflare Pages address. Lead emails to Zacc work without a domain; the automatic reply to clients waits for one.
- **City shown on the site** (`contact.yml` has no `address`).
- **Switchlink's permission** to show the CRM with their name and logo.
- **What may be said publicly about WorldQuant BRAIN work.** Until decided, describe the tools only: no alphas, data or results.
- **Price bands** (KES) for the project estimator.
- **The collective-door number**: how many seekers must reach the Queen's Chamber before the Big Void opens.
- **First three articles.** Suggested: putting AI agents to work, taking M-Pesa payments safely, finding profit leaks in shop data.

## Earlier
- **17 November 2026:** [plan v1](2026-11-17_plan-v1.pdf) written. Superseded by v2 wherever they differ.
