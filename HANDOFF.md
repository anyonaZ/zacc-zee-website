# Handoff: ZaccZee Tech website

Read this first in any new session about this repository. It says where the work stands, the rules that hold, how the code is laid out, and what comes next. **Update it after every change** (Zacc's rule, 17 November 2026).

## 1. What this is

The company website for ZaccZee Tech: a portfolio that wins clients for app builds and AI adoption, with a hidden labyrinth (the Inner Pyramid) for keen-eyed visitors. Owner: Zacc (Zaddock Ogada Anyona). He works on one laptop (Lenovo T470s, Arch Linux) and an Android tablet.

- Plans, decision record and mock-ups: [`docs/plans/`](docs/plans) — start with [`DECISIONS.md`](docs/plans/DECISIONS.md).
- Case-study screenshots and what may be published: [`docs/screenshots/`](docs/screenshots).
- Brand: private repo `anyonaZ/zacc-zee-brand` (logos, Verdigris colours, Space Grotesk + Inter, voice rules, `contact.yml`).

## 2. Rules that hold

- **Public pages speak plainly.** The mystery lives only in the logo, the tagline, visual details and the labyrinth. A client never has to solve a riddle.
- **No running costs for now.** Free plans only. Paid features (Ask ZaccZee, the Guardian, M-Pesa deposits on proposals) may be built but must ship **switched off**. A free-tier limit switches a feature off for the day rather than creating a bill.
- **Contact details come from `contact.yml`** in the brand repo, never typed into this repo (`npm run brand` writes them to the ignored `.env.local`; Cloudflare gets them as environment variables). WhatsApp uses the phone number.
- **Hidden content is never committed in plain text.** It lives in `vault/` (ignored by Git) and is encrypted before commit.
- **Brand:** ten Verdigris colours unchanged (`src/styles/brand-tokens.css` is synced, never edited), plus five web tones in `global.css` (Abyss, Verdigris Glow, Lichen, Electrum, Patina Glass). One gold element per screen; on the home hero it is the gilded capstone, so the hero's main button is Verdigris Glow. Logo files are never recoloured; one logo per screen (the header shows only the wordmark on Home because the hero carries the logo).
- **Every effect has a plain fallback:** reduced motion and Save-Data get a still frame; the English text is always in the page; decorative glyphs are hidden from screen readers.
- **Budgets:** home page JavaScript under 60 KB compressed (now about 3 KB; the form pages 3 to 5 KB); WCAG 2.1 AA (axe-core finds no violations on any public page, in both the dark theme and Daylight).
- **Brand voice on public pages:** no explanation of the logo, Thoth, "Know Thyself" or ancient knowledge (brand repo, `docs/voice-and-tone.md`). The About page stays plain.
- **No `wrangler.toml` in the repository root.** It would make the file the source of truth for the Cloudflare Pages project, lock the dashboard variables and force the contact details into Git. The live project is set up in the dashboard; `wrangler.local.toml` is for the laptop only.
- **Leads are saved before they are emailed**, so a failed email or a used-up free email allowance never loses a brief.
- **Work happens on branches with a pull request for Zacc to merge.** Keep this file current in every PR.

## 3. State (14 December 2026)

- **Seshat, our own web technology** (plan approved 20 November; `docs/plans/2026-11-20_seshat-plan-v1.pdf`, decisions in `DECISIONS.md`). It is built in its own private repository, `anyonaZ/seshat-tech`, and brought into this site by branches here (`seshat-tablets`, `seshat-spark`, `seshat-lamp`, `seshat-sky`). **S1, the Reckoner** (time and sky: calendars, the Moon, the Sun, 1,630 stars, risings, Sirius's return, the Borana reading) is built and tested in `seshat-tech` PR #1. The Inner Pyramid's Part B waits for the Lamp (S5), and **the site launches with the pyramid on Seshat** (Zacc's choice). Read `seshat-tech/HANDOFF.md` for its state.

- Plans approved; see `DECISIONS.md` (latest answers: domain in budget, paid features built but off, first three articles chosen, shared door needs 3 seekers, CRM shown without Switchlink's identity).
- `main`: plans, mock-ups, screenshots, **phase 1** (PR #1: Astro site, brand sync, home page with the pyramid hero, cross-section menu, eye cursor, footer moon) and **phase 2** (PR #2: the Hall of Records, eight case studies as a content collection, portcullis page transitions).
- **Phase 3** (PR #3, merged):
  - **Selling pages:** Services (three services with deliverables, typical length, proof and "Discuss this"), AI for business (where AI helps first, the three-step offer, guardrails, proof, questions), How we work (five phases as pyramid courses, what you own, habits), About (founder story from the repositories, five principles; no photo, no WorldQuant), Privacy (written for Kenya's Data Protection Act, 2019).
  - **Start a project** (`/start`): four steps (idea, business, scope, details), progress drawn as a pyramid of four courses, a draft kept on the device, a review before sending, prefill from "Discuss this", the estimator and the readiness check, and a WhatsApp or email fallback carrying the whole brief if sending fails. Without JavaScript it is one plain form that still works. The thank-you page sets the project's name in a cartouche (`src/scripts/signs.ts` spells it in the brand's fifteen signs, decoration only).
  - **Form back end** (`functions/api/lead.ts`, Cloudflare Pages Function): Turnstile, a honeypot field, at most 5 sends an hour per visitor (only a salted hash of the address, kept a day), saves to D1 (`migrations/0001_leads.sql`), emails Zacc through Resend with reply-to set to the visitor. Visitor emails are built but **off** (`CLIENT_EMAILS`) until a domain is verified in Resend. Leads older than 12 months are deleted on each new send. Tested locally with Wrangler: save, redirect without JavaScript, JSON, honeypot, consent check, rate limit.
  - **Project estimator** (`/estimate`): five questions give a timeline in phases and the project's name in a cartouche; "Use as my brief" carries it into the form. **No prices are shown** until Zacc sets the bands in `src/config/pricing.ts`.
  - **AI readiness check** (`/ai/readiness`): ten questions, scored in the browser, a score drawn as a filling pyramid, the three tasks most worth automating with a pilot for each, Save as PDF (print styles), and an optional "send me this result" that reaches Zacc as a lead.
  - **Daylight and Quiet modes** (footer switches, remembered on the device, applied before the first paint): Daylight remaps the web tones to papyrus (`src/styles/daylight.css`); the home hero, the Hall, case-study headers, call-to-action bands, the menu and the footer stay dark. Quiet stops the rain, the Rosetta reveal and the portcullis (`src/scripts/prefs.ts` is the one check every animation uses).
  - **Installable and offline:** `public/manifest.webmanifest`, `public/sw.js` (pages network-first with the last copy kept for offline reading, built files cache-first, `/offline` for pages never opened; forms are never cached). Registered only on HTTPS in production.
- **The cursors** (redesigned 19 November at Zacc's request; they replace the five-symbol ladder of 18 November, whose concepts and drawing stay in `docs/cursors/` for the record): a **stone pyramid whose apex is the pointer's tip**, seen from one corner, with courses of stone and a Verdigris Glow edge, crowned with a **glowing gold capstone**. See `docs/cursors/pyramid-in-use.png`.
  - **Every visitor:** the gold capstone. **Over anything that opens** (links, buttons, the form's choice chips), the capstone **lifts off on a band of light, with four rays**. A plain text beam where you type; the capstone goes dark on anything disabled.
  - **Once a seeker has cracked a code in the site** (any stage from 1, set by `reach()` in `src/scripts/seeker.ts`): the capstone glows as a **red sun**, in every form, and the text beam carries a small red sun. The change follows them across the public pages. To make only the final code (stage 4) turn it red, change `html[data-seeker]` to `html[data-seeker="4"]` in `global.css`.
  - **Near a hidden door** (any element with `data-door`): two faint ripples beside the pyramid.
  - It cannot be faked: each stage needs the key its chamber hands out, checked against a hash that `npm run seal` writes (`src/labyrinth/<set>.json`, read by `src/config/seeker.ts`). Until Zacc seals his own chambers, everyone on the live site sees gold.
  - Mouse and trackpad only: phones, tablets and Windows high-contrast mode keep the system cursor. Each cursor has a PNG fallback. The hotspot is the apex (16, 6).
  - Checked in Chrome (19 Nov): pages, links, choice chips, text fields, disabled controls, hidden doors and busy forms show the right cursor for a visitor and at every seeker stage; a forged stage is wiped on load; touch and high-contrast keep the system cursor; all 18 files load.
- Pages are now built as `about.html` rather than `about/index.html`, so Cloudflare serves `/about` with no redirect.
- The private preview artifact ("ZaccZee Tech website: preview") holds every page. Its forms cannot send (there is no server behind it), so they show the WhatsApp and email fallback.
- **Phase 4, Writing** (PR #8, merged):
  - **Writing index** (`/writing`): every public article with its sigil, topic, date and reading time; topic filters; an RSS link. Glimpsed scrolls sit among the articles, titled in signs, with the line "This scroll is sealed." (never at the top of the list).
  - **Article page** (`/writing/<slug>`): a papyrus sheet inside the dark site, the sigil and details in the left margin, a drop capital, side notes in the right margin (`<aside>` in the Markdown), pull quotes (`>`), tables, code in brand colours, a progress pyramid that fills as you read and gilds its capstone at the end (a thin line on phones), reading time at top and bottom, the next step matched to the topic (AI → readiness check, Building → estimator, Data → a data brief), and the next article. Article structured data (BlogPosting) for search.
  - **Three articles** (`src/content/writing/`), Zacc's three choices: putting AI agents to work, taking M-Pesa payments safely, finding profit leaks in shop data. Written from the repositories and checked against Safaricom Daraja sources; no invented results. **Zacc to read and approve before launch.**
  - **Sealed scrolls:** written in `vault/scrolls/` (ignored by Git), sealed by `npm run seal` (AES-256-GCM, key from the answer by PBKDF2-SHA256 at 600,000 rounds), opened in the browser with the right words; nothing is sent anywhere and a wrong answer opens nothing. A device remembers scrolls it has opened. Glimpsed scrolls get a page at `/writing/scroll/<id>` (noindex, out of the sitemap and the feed); hidden scrolls get no page: they travel inside the chamber that shelves them (phase 5). One **example** scroll is committed (answer: "open the example scroll"); it shows only on the dev server and in the preview build (`PUBLIC_SHOW_EXAMPLES=1`), never live.
  - **Share images** for every article and one for the whole site, drawn at build time (satori and resvg, `src/lib/og.ts`), so links look right on WhatsApp, LinkedIn and X. **RSS** at `/writing/rss.xml` (public articles only), a **sitemap** (sealed scrolls, thank-you, offline and 404 pages left out) and `robots.txt`.
  - **No browser editor** (Zacc, 18 November): articles are written on the laptop only.
- **Phase 5, the Inner Pyramid, part A** (branch `phase-5-inner-pyramid`, PR open; built on top of the cursor PR #10). The full guide for writing and sealing it: [`docs/labyrinth/README.md`](docs/labyrinth/README.md).
  - **Sealed chambers.** `npm run seal` now also seals every chamber in `vault/chambers/` into `src/content/chambers/` (`scripts/seal-chambers.mjs`). Each chamber has its own key and address, both made from the vault's secret. Its words, hints and doors are encrypted with its key. Each door holds the next chamber's key, locked under the answer (PBKDF2, 600,000 rounds) or under a token handed over when something happens. Only the Entrance is open to anyone who finds a threshold. Sealing again changes nothing that did not change.
  - **The example pyramid.** 18 chambers with placeholder words and answers (`docs/labyrinth/example-vault/`, answers in its `walkthrough.md`): Entrance, Subterranean Chamber (with the pit), Well Shaft, Ascending Passage (three plugs), Queen's Chamber (the Mirror, the scanner), Gantenbrink's Door (layers), Grand Gallery (the shelf), Hall of Two Truths (42 seconds of stillness), Antechamber (two signs and a measurement), King's Chamber (all eight signs, the empty coffer), Relieving Chambers I to V (a held note, then the cartouche keepsake), Star Shafts (night only), North Face Corridor (face north with a phone; newest finds), the Big Void (no way in yet). It shows only on the dev server and in the preview; on the live site the pyramid stays closed until Zacc seals his own (`src/labyrinth/real.json`).
  - **Chamber page** (`/p/<address>`, noindex, out of the sitemap): the torch (only the words near its light can be read; "Raise the torch" lights everything, and Quiet or reduced motion keeps everything lit), the scanner (hidden doors show as outlines), the eye (Zacc's hints one at a time), layers, the Mirror and the coffer, the keepsake (the seeker's name in signs, saved as a PNG with a red builder's mark), the shelf of hidden scrolls, and the doors: a word, several parts, the eight signs (with a sign keypad), stillness, compass, a held note (microphone, nothing recorded or sent), night, the mark outside the box, the scanner's door. Doors that need a phone or a microphone also have a word.
  - **The seeker's papyrus** (`/p/papyrus`): a map of the pyramid in cross-section, north on the left, with found chambers lit; the chambers found, signs gathered and tools carried; a restore code to carry it all to another browser; and "Burn this papyrus" (asks twice). Kept in the browser only.
  - **The eight thresholds** (`src/scripts/thresholds.ts`), all leading to the Entrance: hold the header logo for three seconds; click a gold column of rain on the home page; type "know thyself" anywhere; type the word the How we work phases spell anywhere; the hairline at the foot of the founder story on About; the full moon in the footer; select all on How we work to find the line outside the box; `enter()` in the console (an HTML comment on every page says so). Plus a crack in the 404 page's fallen stone, and `/sanctum`, a false door listed in `robots.txt`. Typed words are kept only as salted hashes.
  - **Closed to search engines** (Zacc, 20 Nov): `robots.txt` forbids `/p/` and `/sanctum`; those pages also send `noindex, nofollow` in their HTML and in an `X-Robots-Tag` header (`public/_headers`), and stay out of the sitemap. Every `noindex` page on the site now says `noindex, nofollow`.
  - **How we work's phases are renamed** Hear, Outline, Raise, Unveil, Support (they spell the scroll threshold's word); the home page now shows the same five.
  - **Inside the pyramid there is no daylight:** chambers, the papyrus and the false door stay dark in Daylight mode.
  - The hieroglyph font subset gained seven signs (eye, feather, house, sun, star, pyramid, heart; `scripts/subset-glyphs.py`). `public/sw.js` is at `zz-v5`.
  - Checked in Chrome (19 Nov): the whole example walked twice (down through the box and the well shaft, up through the plugs and the Queen's Chamber; the held note with a recorded 220 Hz A; 42 seconds of stillness; night refused by day; the keepsake saved), a deep chamber sealed to a stranger, the restore code carried to a phone-sized browser, all eight thresholds plus the crack (and a typed word inside a form field does not count), the stage reaching 4, layers and hints remembered, the live build with no chambers and no example data. axe: no WCAG A/AA problems in 21 pages, in both themes.
- **The Ethiopian calendar, low-key, and an exact moon** (branch `ethiopian-calendar`, PR #12), Zacc, 20 Nov:
  - Information meant for the public reads in the Gregorian calendar: article dates, work periods and statuses, the certificates, the privacy notice, the copyright year. Dates for machines (`<time datetime>`, structured data, RSS, the sitemap) stay ISO.
  - The Ethiopian calendar is the site's own calendar, kept low-key (`src/scripts/ethiopian.ts`, checked against browsers' built-in Ethiopian calendar for every day from 1990 to 2040): today's date under the footer moon ("11 Hidar 2019", no label), a small line under each article's Gregorian date ("9 Hidar 2019 E.C."), a tooltip on the dates in the writing list, and every date inside the Inner Pyramid (papyrus "found" dates, the keepsake's year, the newest finds).
  - The footer moon is now computed from the positions of the Moon and the Sun (Meeus, *Astronomical Algorithms*, chapters 25 and 47). Checked against PyEphem for 320 new, quarter and full moons, 2020 to 2026: the worst error was 3 minutes. The four main phases carry their name for 12 hours either side of the exact moment. The full-moon door stays open for about 1.8 days either side, as before.
- **Temporary hosting on Hostinger** (Zacc, Nov–Dec 2026): until the site's own hosting is bought, it runs as a subdomain of i12farm.com on Hostinger. Pages are built as `about.html` (`build.format: "file"`), which Cloudflare serves at `/about` but Hostinger did not, so every page but the home page gave 404. `public/.htaccess` (14 Dec) serves `/about` from `about.html` (also `/ai` beside the `ai/` folder), uses our own `404.html`, and sends the Inner Pyramid's `X-Robots-Tag`, as `_headers` does on Cloudflare. Cloudflare ignores the file. No database there: `/api/lead` does not exist on Hostinger, so the forms show their WhatsApp/email fallback (Zacc does not need stored submissions yet). The Neon project is unused and can be deleted. Plan for later: a Hostinger KVM 1 server, with the leads in SQLite (the tables are already SQLite, written for D1).
- **Sharper wording on every public page** (branch `copy-sharpen`, Zacc, 14 Dec): the site now leads with AI for Kenyan fintechs and growing businesses, then apps and M-Pesa payments. Home hero, section headings, the three services (AI is now first, `src/config/offer.ts`), the call-to-action band, About's title, the AI page's use cases (a fintech and lending column), menu notes and the footer line were rewritten. Every inner page now ends with **Next stop** (`src/components/NextStop.astro`), one link to the next page in the menu with a line on what it holds, so a visitor is always led on; add a line to its `teasers` when a page is added to `nav.ts`. The home hero's "Recent work" names now link to their case studies, and the call-to-action band offers the estimator and readiness check to visitors not ready to talk. The Writing page gained the call-to-action band. After the AI Lab merged (15 Dec), the Lab got its menu note, a Next stop and a link from the AI page's proof section. Untouched: the How we work phase names (the threshold word), every threshold, the tagline, the "Capstone" and "Entrance" notes, and all hidden pages. axe: no WCAG A/AA problems on the seven public pages, in both themes.
- **AI Lab** (`/lab`, branch `ai-lab`, Zacc, 14 Dec 2026): a page presenting five Claude projects for Kenyan fintechs: the M-Pesa statement analyst (**being built**, by Zacc in its own project; plan: the artifact "M-Pesa statement analyst" in the claude.ai project), the compliance copilot, the Swahili/Sheng/English support agent, the loan application reviewer and an open-source Daraja MCP server (all **planned**). Each shows the problem, what it will do, what it proves, and its status. The page promises a write-up per project (problem, hours saved, cost per 1,000 runs in KES, what went wrong). **No demos, dates or results are shown until they exist.** All the words and statuses live in `src/config/lab.ts`: change `status` as a project moves and add `demo` or `writeup` links only once they work. "AI Lab" sits in the menu after AI for business, so the header now has seven links; below 1,240 px their gap narrows so they stay on one line down to 961 px. axe: no WCAG A/AA problems on `/lab` in either theme.
- Not yet done: deployment to Cloudflare Pages and the form back end set-up (needs Zacc's Cloudflare and Resend accounts; steps in the README); the animated logo.

### Case-study content notes
- **Field-sales CRM:** client named only as "a Kenyan payments company"; screenshots re-branded; product and statement names kept generic so the client cannot be identified.
- **Alpha Harness Lean:** credits residual-lab (MIT). Screenshots are cropped to remove Zacc's name, email and account figures.
- **i12farm:** map screenshots are cropped to remove Zacc's signed-in name; the seed farm page with a real farmer's name is not used.
- **HYPOLAB:** desktop screens are practice mode; tablet screens are Live but only Cards and Leads are used.
- **Research AI agents:** describes the pipeline only, with no counts, alphas, data or results (BRAIN publicity is still an open question).
- **Biz Metrics:** no screenshots until the notebooks are fixed (postponed by Zacc); a drawing stands in.

## 4. How the code is laid out

| Path | What it holds |
|---|---|
| `scripts/sync-brand.mjs` | Copies logos, icons and colour tokens from the brand repo; writes `.env.local` from `contact.yml` |
| `src/config/site.ts` | Site name, tagline, contact details from `PUBLIC_CONTACT_*` (placeholders if empty), WhatsApp link |
| `src/config/nav.ts` | The public pages in order (each is a course in the cross-section menu) |
| `src/styles/global.css` | Web tones, base type, cartouche buttons, `.course` sections cut at 51°50′, the cursors (`--zz-cur-*` variables), Rosetta overlay |
| `src/layouts/Base.astro` | Page shell: head, header, menu, footer, shared scripts |
| `src/components/` | `Header`, `CrossSection` (rail, bar, menu dialog), `Hero`, `Services`, `GlyphSeam`, `WorkHall` (home preview of featured cases), `AIBand`, `Process`, `CallToAction`, `NextStop` (link to the next page at the foot of inner pages), `Footer` (moon phase), `PageStub` |
| `src/content/writing/*.md`, `src/lib/writing.ts` | Public articles; the shared helpers (lists, reading time, topic next steps) |
| `src/pages/writing/index.astro`, `[slug].astro`, `scroll/[id].astro`, `rss.xml.ts` | The Writing index, the article page, a glimpsed scroll's page, the feed |
| `scripts/seal.mjs`, `src/scripts/unseal.ts`, `src/content/scrolls/` | Sealing on the laptop, opening in the browser, the sealed scrolls (only these are committed) |
| `src/lib/og.ts`, `src/pages/og/`, `src/assets/fonts/` | Share images drawn at build time, and the fonts they use |
| `src/components/Sigil.astro`, `src/scripts/signs.ts` | An article's sigil; spelling titles and names in the brand's signs |
| `src/scripts/hero.ts` | Rain, muon specks and the lamp (pause off screen; still frame for reduced motion, Save-Data and Quiet). The lamp (plan v1, Motion): on desktop a soft warm light follows the pointer across the hero, eased like something carried, and wherever it goes it reveals something: the signs inside the pyramid glow, dust hanging in the air catches the light (seen only in the lamplight), and the muon specks brighten as they pass through. The `.hero__lamp` element in `Hero.astro` is the glow in the air; the rain canvas carries the light on the stone; the muon canvas carries the dust. Off on touch, for reduced motion, Save-Data and Quiet |
| `src/scripts/rosetta.ts` | Headline translation from signs to English, once per visit |
| `src/scripts/seeker.ts`, `src/config/seeker.ts` | The seeker's depth: `reach(stage, key)`, called by a chamber when it opens; the checks come from `src/labyrinth/<set>.json` |
| `docs/labyrinth/` | The guide to writing and sealing the Inner Pyramid, and the example vault with its walkthrough |
| `scripts/seal-chambers.mjs`, `scripts/seal-common.mjs` | Sealing the chambers (run by `npm run seal`; `-- --example` for the example) |
| `src/content/chambers/`, `src/labyrinth/` | The sealed chambers; the little the public site knows (Entrance address, stage checks, typed words as hashes) |
| `src/pages/p/[slug].astro`, `src/scripts/chamber.ts`, `doors.ts`, `keepsake.ts` | A chamber's page; opening it and drawing what it holds; the doors that open to an action; the cartouche keepsake |
| `src/pages/p/papyrus.astro`, `src/scripts/papyrus.ts`, `map.ts` | The seeker's papyrus, its storage and restore code, and the map |
| `src/scripts/thresholds.ts`, `src/scripts/labyrinth-public.ts`, `src/pages/sanctum.astro` | The thresholds into the pyramid; which set this build shows; the false door |
| `public/cursors/` | The cursors (SVG, with PNG fallbacks): the pyramid with a gold capstone and with a red sun, each as pointer, link and near-a-door, plus two text beams and the dark capstone; drawn by `scripts/make-cursors.py`, PNGs by `scripts/cursor-pngs.py` |
| `docs/cursors/` | The pyramid cursors in use (`pyramid-in-use.png`); Zacc's earlier concepts and the retired ladder, for the record |
| `src/content.config.ts` | The `work` collection schema and the Work page filters |
| `src/content/work/*.md` | One case study per file: facts, outcomes, images, links, then the story in Markdown |
| `src/assets/cases/<slug>/` | Case-study screenshots (optimised to WebP at build) |
| `src/pages/work/index.astro`, `src/pages/work/[slug].astro` | The Hall of Records and the case-study page |
| `src/components/Stela.astro`, `Frame.astro`, `Diagram.astro` | A stone record, a device frame for screenshots, and the stand-in drawings |
| `src/scripts/hall.ts` | Torch lighting and filters for the Hall of Records |
| `public/brand/`, `public/fonts/` | Synced logos and icons; the hieroglyph font subset and its licence |
| `src/config/offer.ts` | The three services, what each delivers, typical length and proof; the brief form's project types |
| `src/config/pricing.ts` | Estimator rules (weeks, factors) and price bands (null until Zacc sets them); the brief form's budget choices |
| `src/config/readiness.ts` | The readiness check's ten questions, scoring, levels and the six tasks it can suggest |
| `src/pages/services.astro`, `ai/index.astro`, `how-we-work.astro`, `about.astro`, `privacy.astro` | The selling pages and the privacy notice |
| `src/pages/lab.astro`, `src/config/lab.ts` | The AI Lab page; its five projects, statuses and the write-up promise |
| `src/pages/start/index.astro`, `start/thanks.astro`, `src/scripts/brief.ts` | The project brief and its cartouche ending |
| `src/pages/estimate.astro`, `src/scripts/estimate.ts` | The estimator |
| `src/pages/ai/readiness.astro`, `src/scripts/readiness.ts` | The AI readiness check |
| `src/components/PageHero.astro`, `Cartouche.astro` | The dark band at the top of inner pages; a name in a cartouche |
| `src/scripts/prefs.ts`, `modes.ts`, `src/styles/daylight.css` | When to keep still; the Daylight and Quiet switches; the Daylight theme |
| `functions/api/lead.ts`, `migrations/`, `wrangler.local.toml`, `.dev.vars.example` | The form back end, its database, and local testing (see README) |
| `public/manifest.webmanifest`, `public/sw.js`, `src/pages/offline.astro` | The installable site and offline reading |

Run it: see the README (`npm install`, `npm run brand`, `npm run dev`).

**The cursors:** set a cursor only through the variables in `global.css` (`var(--zz-cur-link)` and so on), never a bare `cursor: pointer`, so each stage, touch screens and high-contrast mode all work. Mark a hidden door with `data-door` (in phase 5, better added by script than written in the page, since the public can read the HTML). A chamber with a `stage` calls `reach(stage, key)` when it opens; the seal makes the keys, hides them in the chambers and writes their checks, so there is nothing to do by hand. To see the red sun without keys: `npm run dev` and add `?seeker=1` to any address (`?seeker=0` for gold). To redraw: edit `scripts/make-cursors.py`, run it and `scripts/cursor-pngs.py` on `public/cursors`, and bump `VERSION` in `public/sw.js`. If the apex moves, change the hotspot (`16 6`) in `global.css`. Cursors stay 32 px: Chrome drops larger ones near the edges of the window.

**To write an article:** add `src/content/writing/<slug>.md` (the file name becomes the address). Front matter: `title`, `summary` (one or two sentences, quoted), `date` (2026-11-20), `topic` (`building`, `ai`, `data` or `notes`), optional `tags`, `sigil` (three signs; made from the title when left out), `updated` and `draft: true` (dev server only). Write plainly (brand voice rules). Put a side note in `<aside>…</aside>` on its own lines. `npm run check` validates it; the share image, feed and sitemap follow by themselves.

**To write a sealed scroll:** add `vault/scrolls/<name>.md` on the laptop with `title`, `answer`, `kind` (`glimpsed` or `hidden`), `chamber` (for hidden ones), `date`, then the text. Run `npm run seal`; commit only what appears in `src/content/scrolls/` (and `src/content/chambers/`, since a hidden scroll travels inside its chamber). Changing the answer or the file name gives the scroll a new address; `npm run seal -- --prune` removes old copies. Keep long answers for anything personal: a short one can be guessed. Never commit `vault/`.

**To add a case study:** put its screenshots in `src/assets/cases/<slug>/`, copy an existing file in `src/content/work/`, fill in the front matter (set `featured: true` to show it on the home page, `order` for its place), and write the story below it. Quote any list item that contains a colon. `npm run check` validates it.

## 5. Phases

| Phase | Scope | Status |
|---|---|---|
| 1. Foundation and signature UI | Astro, brand sync, tokens, cross-section navigation, home page (capstone, rain, muon specks, Rosetta reveal); pyramid cursors 19 Nov | Done (PR #1, merged); pyramid cursors in PR #10 |
| 2. Work | Hall of Records page, case-study template, eight case studies with screenshots, portcullis transitions | Done (PR #2, merged) |
| 3. Selling pages | Services, AI for business, How we work, About, Privacy, Start a project + form back end; estimator, AI readiness check, Daylight/Quiet modes, installable | Done (PR #3, merged) |
| 4. Writing | Index, article page, sigils, share images, RSS, sitemap, sealed and glimpsed scrolls; first three articles (no browser editor: Zacc, 18 Nov) | Done (PR #8, merged) |
| 5. The Inner Pyramid | **A:** sealed chambers, the example pyramid, chamber page, torch, scanner, eye, papyrus and map, restore code, eight thresholds, false door, Two Truths, voice door, compass, night, empty coffer, cartouche keepsake, shelf. **B:** the living sky over Giza, the seked rod and the Antechamber's measurement, hidden pixels in share images | A merged (PR #11); B waits for the Lamp (Seshat S5) |
| Seshat | Our own technology (separate repo `anyonaZ/seshat-tech`): S1 the Reckoner, S2 Medu and tablets, S3 the Spark, S4 the Lamp, S5 Part B on the Lamp, S6 settle | S1 built (seshat-tech PR #1); S2 next |
| 6. Polish and launch | Speed, accessibility, search, analytics, domain, launch. **After Seshat** (Zacc, 20 Nov) | Not started |
| 7. After launch | Proposals, portal, demos, Kiswahili, Workshop, seekers' lights, collective door (3 seekers), muon game, dated scrolls, physical keys, AR; paid features built but off | Not started |

## 6. Next steps

1. Zacc reviews the pyramid cursor PR (#10) and the phase 5 part A PR. To walk the example: `npm run dev`, type "know thyself" on any page, then follow `docs/labyrinth/example-vault/walkthrough.md`.
2. Zacc writes his own chambers: `cp -r docs/labyrinth/example-vault vault`, set `secret: REPLACE`, write the words, `npm run seal`, commit `src/content/chambers/` and `src/labyrinth/real.json` (guide: `docs/labyrinth/README.md`).
3. Seshat: Zacc merges PR #12 here and `seshat-tech` PR #1, installs Rust on the laptop (`sudo pacman -S rustup && rustup default stable && rustup target add wasm32-unknown-unknown`), then S2 (Medu and tablets) begins. Phase 5 part B is built on the Lamp in S5.
4. Zacc connects the repo to Cloudflare Pages and sets up the form back end, following the README: D1 database and binding, Turnstile widget and keys, a Resend API key, `LEAD_TO_EMAIL`. Then send a test brief from the preview link.
5. Once the domain is bought and verified in Resend: set `LEAD_FROM_EMAIL` and switch `CLIENT_EMAILS` on, so visitors get a confirmation and their readiness result.
6. Zacc reads the three articles before launch.
7. AI Lab: when the statement analyst works, set its `status`, add its `demo` and `writeup` links in `src/config/lab.ts`, and publish the write-up as an article (topic `ai`).

## 7. Open questions for Zacc


- **The Inner Pyramid's words:** every chamber's text, questions, answers and hints are placeholders. The example's answers (down, myself, library, balance…) are deliberately easy; choose your own, longer for anything personal.
- **How we work's phase names** changed to Hear, Outline, Raise, Unveil, Support so they spell the scroll threshold's word. Confirm they read well to clients, or pick another set of names with a word in their first letters.
- **The doors that need time or a device:** 42 seconds of stillness, a held A for the granite, night as 18:00 to 06:00 by the visitor's clock, north for the compass. Keep or change.

- **Cursors:** which cracked code turns the capstone red: the first one (as built) or only the final one in the King's Chamber?
- **KES price bands** for the estimator (`src/config/pricing.ts`, `price` per kind of project). Until then it shows timelines only.
- **Budget choices** in the brief form are proposals (under 100,000; 100,000 to 300,000; 300,000 to 750,000; 750,000 to 2,000,000; over 2,000,000; not sure yet). Confirm or change.
- **Typical lengths** on the Services page and in the estimator are proposals from the portfolio. Confirm or change.
- **Privacy notice:** confirm 12 months for keeping briefs, and have a lawyer read it before launch. Also check whether ZaccZee Tech must register with the ODPC as a data controller (registration is not required below KES 5 million turnover with fewer than 10 employees, unless the processing is in a listed category).
- **Booking link:** a free Cal.com (or similar) page, if wanted, set as `PUBLIC_BOOKING_URL`.
- **About page:** check the founder story (written from the repositories). Added 18 Nov at Zacc's request: daily Linux work (Arch Linux built from scratch) and two certificates, each linked to the issuer's own page (Google Data Analytics on Coursera, February 2026; Responsive Web Design on freeCodeCamp, May 2023). The certificate PDF is not published; the Coursera link verifies it.
- Still open from before: the city shown on the site; what may be said about WorldQuant BRAIN work; which domain to buy.
