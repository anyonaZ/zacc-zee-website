# Decisions

The record of what Zacc approved, changed or turned down. Newest first. The plan PDFs in this folder are the detail; this file says which parts of them stand.

## 20 November 2026: Seshat, our own web technology (plan v1 approved)

Plan: [2026-11-20_seshat-plan-v1.pdf](2026-11-20_seshat-plan-v1.pdf). Zacc's answers to its twelfth section:

1. **The plan is approved.**
2. **The names stay:** Seshat (the technology), the Reckoner (time and sky), Medu (the language), tablets (sealed files), the Spark (the threshold runner), the Lamp (the engine).
3. **Rust.**
4. **Repository:** `anyonaZ/seshat-tech` (private), separate from this one.
5. **Wait for Seshat:** the site launches with the Inner Pyramid already on Seshat (not "launch first").
6. **All four time doors:** the full moon, the added days (Pagume), the star and the moon (Borana), Sirius returns.
7. **The Borana reckoning is included,** credited plainly, with no claims beyond the scholarship.
8. **A foundation deposit in every build,** openable from the deepest chamber.
9. **Part B of the Inner Pyramid waits** for the Lamp (S5) instead of being built in JavaScript now.
10. **The Lamp keeps the look the chambers already have** (dark stone, the torch, Verdigris type), so no separate mock-up is needed.

Also from Zacc: Seshat must be **adaptable to any project, robust, lightweight, more powerful than the usual tools, and private** ("very crucial"). These are written into `PRINCIPLES.md` and `PRIVACY.md` in `anyonaZ/seshat-tech`.

Earlier the same day: the chambers need no screen-reader copy, and a determined expert who takes Seshat apart counts as the keen eye. Plan PDFs follow the brand guide in `anyonaZ/zacc-zee-brand`.

## 20 November 2026: the Ethiopian calendar and an exact moon

- Zacc: information meant for the public uses the Gregorian calendar (article dates, work periods, certificates, the privacy notice, the copyright year), but the site's own calendar is the Ethiopian one, kept low-key: today's date under the footer moon, a small Ethiopian line under each article's date, and every date inside the Inner Pyramid. (Replaces a first version, the same day, that showed all dates in the Ethiopian calendar.)
- Zacc: the footer moon must be exact to the hour. It is now computed astronomically (within minutes).

## 20 November 2026: the Inner Pyramid stays out of search engines

- Zacc: the pyramid's pages must not be crawlable. `robots.txt` forbids `/p/` and `/sanctum`; the pages also send `noindex, nofollow` (HTML and `X-Robots-Tag`), and stay out of the sitemap.

## 19 November 2026: the Inner Pyramid, part A (built for review)

Zacc asked to proceed to phase 5. Choices made while building, for Zacc to confirm or change:

- **Two parts.** Part A is the walkable pyramid: sealing, chambers, doors, papyrus, map and thresholds. Part B is the instruments of the sky: the living sky over Giza, the seked rod and hidden pixels. The lights of other seekers, the collective door (3 seekers) and the muon game stay in phase 7, since they need a server.
- **Every chamber is encrypted, and the vault's secret makes every key and address.** Only the Entrance is open to anyone who finds a threshold. Doors that open to an action (stillness, compass, a held note, night, the mark outside the box, the scanner) are honest gates, not locks; the guide says so.
- **Hints come from Zacc, not from AI.** The eye shows the hints written for each chamber, one at a time (the AI Guardian stays off, as decided on 17 November).
- **The example pyramid ships with placeholder words**, shown only on the dev server and in the preview. The live site has no chambers until Zacc seals his own.
- **How we work's phases were renamed** Hear, Outline, Raise, Unveil, Support, so they spell the scroll threshold's word (plan v1, "The scroll"). The home page shows the same five.
- **No daylight inside the pyramid:** chambers stay dark in Daylight mode.
- **Doors that need a phone or a microphone also open with a word**, so nobody is shut out by their device or their voice.

## 19 November 2026: the pyramid cursor

- **The cursor is a pyramid** whose apex is the pointer's tip, crowned with a glowing gold capstone. Over a clickable link the capstone lifts off on a band of light, with rays.
- **Once a seeker has cracked a code in the site, the capstone glows as a red sun.** As built, the first cracked code does it; this can be narrowed to the final code alone (HANDOFF.md, section 7).
- This replaces the five-symbol ladder chosen on 18 November (Wedjat, Djed, Scarab, Ankh, Thoth) and its glint. The concepts and the ladder drawing stay in `docs/cursors/` for the record.

## 17 November 2026, later: Zacc's answers

- **Domain name:** within budget; Zacc will buy one. Until then the site runs on its free Cloudflare Pages address.
- **No new running costs for now**, because the site does not earn yet. The paid features (Ask ZaccZee, the Guardian, M-Pesa deposits on proposals) may still be **built, but switched off** behind a setting, so they can be turned on later without new work. Switched off, they cost nothing.
- **First three articles:** (1) putting AI agents to work, (2) taking M-Pesa payments safely, (3) finding profit leaks in shop data.
- **CRM case study:** Switchlink has not paid for the system, so it is shown **without Switchlink's name or logo**. A matching ZaccZee logo replaces theirs in the screenshots.
- **The shared door:** it takes **3 seekers**. The Big Void opens for everyone once three seekers have reached the Queen's Chamber.
- **POS receipt photo:** not available for now. The POS case study uses the till screenshot only.
- **HYPOLAB tablet screenshots:** received (Week, Leads, Cards, Drafts, Journal, Data), saved in `docs/screenshots/from-zacc`.
- **HANDOFF.md:** kept at the repository root and updated after every change.

## 17 November 2026: plan v2 and the feature addendum

### Plan v2: approved
Everything in [plan v2](2026-11-17_plan-v2.pdf) is approved, with these exceptions:

- **Repository fixes are postponed.** The insurance advisor site's quote page (raw code shows at the top) and the Biz Metrics notebooks (stop at notebook 03, `pd` is not defined) will be fixed later. Until then the advisor case study uses the home and services screens only, and Biz Metrics has no report screenshot.
- **WhatsApp uses the phone number in `contact.yml`** (anyonaZ/zacc-zee-brand). The site reads it from there at build time; the number is not copied into this repository.

Approved as proposed, among others:

- The pyramid concept and all 13 signature ideas.
- On the home hero the gilded capstone is the only gold; the main button there is Verdigris Glow. Elsewhere the main button stays gold.
- The section is called **Writing**.
- ~~Public articles can be written in Markdown files or in a browser editor (Keystatic, open source, GitHub mode).~~ **Changed 18 November:** articles are written only on the laptop, as Markdown files. No browser editor. (Keystatic would also have needed a server on Cloudflare that switches off the form back end.)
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
- ~~Domain name~~ answered above.
- **City shown on the site** (`contact.yml` has no `address`).
- ~~Switchlink's permission~~ answered above: shown without their name or logo.
- **What may be said publicly about WorldQuant BRAIN work.** Until decided, describe the tools only: no alphas, data or results.
- **Price bands** (KES) for the project estimator. Until they are set, the estimator shows timelines only.
- **Proposed in phase 3, to confirm:** the budget choices in the project form, the typical lengths on the Services page, keeping briefs for 12 months (privacy notice), and an optional booking link. Details in HANDOFF.md, section 7.
- ~~The collective-door number~~ answered above: 3.
- ~~First three articles~~ answered above.

## Earlier
- **17 November 2026:** [plan v1](2026-11-17_plan-v1.pdf) written. Superseded by v2 wherever they differ.
