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

## 3. State (18 November 2026)

- Plans approved; see `DECISIONS.md` (latest answers: domain in budget, paid features built but off, first three articles chosen, shared door needs 3 seekers, CRM shown without Switchlink's identity).
- `main`: plans, mock-ups, screenshots, **phase 1** (PR #1: Astro site, brand sync, home page with the pyramid hero, cross-section menu, eye cursor, footer moon) and **phase 2** (PR #2: the Hall of Records, eight case studies as a content collection, portcullis page transitions).
- **Phase 3** (PR #3, merged):
  - **Selling pages:** Services (three services with deliverables, typical length, proof and "Discuss this"), AI for business (where AI helps first, the three-step offer, guardrails, proof, questions), How we work (five phases as pyramid courses, what you own, habits), About (founder story from the repositories, five principles; no photo, no WorldQuant), Privacy (written for Kenya's Data Protection Act, 2019).
  - **Start a project** (`/start`): four steps (idea, business, scope, details), progress drawn as a pyramid of four courses, a draft kept on the device, a review before sending, prefill from "Discuss this", the estimator and the readiness check, and a WhatsApp or email fallback carrying the whole brief if sending fails. Without JavaScript it is one plain form that still works. The thank-you page sets the project's name in a cartouche (`src/scripts/signs.ts` spells it in the brand's fifteen signs, decoration only).
  - **Form back end** (`functions/api/lead.ts`, Cloudflare Pages Function): Turnstile, a honeypot field, at most 5 sends an hour per visitor (only a salted hash of the address, kept a day), saves to D1 (`migrations/0001_leads.sql`), emails Zacc through Resend with reply-to set to the visitor. Visitor emails are built but **off** (`CLIENT_EMAILS`) until a domain is verified in Resend. Leads older than 12 months are deleted on each new send. Tested locally with Wrangler: save, redirect without JavaScript, JSON, honeypot, consent check, rate limit.
  - **Project estimator** (`/estimate`): five questions give a timeline in phases and the project's name in a cartouche; "Use as my brief" carries it into the form. **No prices are shown** until Zacc sets the bands in `src/config/pricing.ts`.
  - **AI readiness check** (`/ai/readiness`): ten questions, scored in the browser, a score drawn as a filling pyramid, the three tasks most worth automating with a pilot for each, Save as PDF (print styles), and an optional "send me this result" that reaches Zacc as a lead.
  - **Daylight and Quiet modes** (footer switches, remembered on the device, applied before the first paint): Daylight remaps the web tones to papyrus (`src/styles/daylight.css`); the home hero, the Hall, case-study headers, call-to-action bands, the menu and the footer stay dark. Quiet stops the rain, the Rosetta reveal, the cursor's glint and the portcullis (`src/scripts/prefs.ts` is the one check every animation uses).
  - **Installable and offline:** `public/manifest.webmanifest`, `public/sw.js` (pages network-first with the last copy kept for offline reading, built files cache-first, `/offline` for pages never opened; forms are never cached). Registered only on HTTPS in production.
- **The cursors** (PR #4 merged the first set on 18 November; the ladder below reached `main` in a follow-up PR, because it was pushed to `cursor-redesign` after PR #4 was merged): redrawn from Zacc's five concepts (`docs/cursors/concepts/`) in the site's own style: a dark Temple Night body with a Verdigris Glow edge, and every arrow's tip cut at 51°50′. **They are a hidden message, not decoration** (Zacc, 18 November): the public sees only the Wedjat, and the pointer changes as a seeker goes deeper into the Inner Pyramid. The ladder is drawn in `docs/cursors/ladder.png`.
  - **0, every visitor:** Wedjat; a light Wedjat over links; a plain text beam; the eye shut on anything disabled.
  - **1, the Entrance:** Djed (the foundation). From here on the text beam carries the Djed's bars, where answers are typed.
  - **2, the Subterranean Chamber or the Ascending Passage:** Scarab, Khepri pushing the sun (becoming: unlearning, or the climb).
  - **3, the Queen's Chamber or the Grand Gallery** (the Well Shaft leads here): Ankh (life; Know Thyself).
  - **4, the King's Chamber, the code broken:** Thoth, and only now the **glint**, a gold spark that twinkles beside his eye when the pointer rests (at most once every 12 seconds; never in Quiet mode or with reduced motion).
  - **Near a hidden door** (any element with `data-door`), at every stage, two faint ripples show beside the pointer: a hint that something is here.
  - The stage is kept on the seeker's device and follows them across the public pages, so a returning seeker notices their pointer has changed. It cannot be faked: each stage needs the key its chamber hands out, checked against a hash in `src/config/seeker.ts` (all null until phase 5 seals the chambers; until then everyone is at 0).
  - Mouse and trackpad only: phones, tablets and Windows high-contrast mode keep the system cursor. Each cursor has a PNG fallback.
  - Checked in Chrome (18 Nov): every stage, link, choice chip, text field, disabled control, hidden door and busy form shows the right cursor; a forged stage in storage is wiped on load; a wrong key does nothing; a right key changes the set and it follows to the next page; the glint fires only at stage 4; touch and high-contrast keep the system cursor.
- Left for phase 5 on purpose: the T hairline beside the founder story (About) and the scroll acrostic in the phase titles (How we work; see the comment in that page before renaming a phase).
- Pages are now built as `about.html` rather than `about/index.html`, so Cloudflare serves `/about` with no redirect.
- The private preview artifact ("ZaccZee Tech website: preview") holds every page. Its forms cannot send (there is no server behind it), so they show the WhatsApp and email fallback.
- **Phase 4, Writing** (branch `phase-4-writing`, PR open; built on top of the cursor PR and `main`):
  - **Writing index** (`/writing`): every public article with its sigil, topic, date and reading time; topic filters; an RSS link. Glimpsed scrolls sit among the articles, titled in signs, with the line "This scroll is sealed." (never at the top of the list).
  - **Article page** (`/writing/<slug>`): a papyrus sheet inside the dark site, the sigil and details in the left margin, a drop capital, side notes in the right margin (`<aside>` in the Markdown), pull quotes (`>`), tables, code in brand colours, a progress pyramid that fills as you read and gilds its capstone at the end (a thin line on phones), reading time at top and bottom, the next step matched to the topic (AI → readiness check, Building → estimator, Data → a data brief), and the next article. Article structured data (BlogPosting) for search.
  - **Three articles** (`src/content/writing/`), Zacc's three choices: putting AI agents to work, taking M-Pesa payments safely, finding profit leaks in shop data. Written from the repositories and checked against Safaricom Daraja sources; no invented results. **Zacc to read and approve before launch.**
  - **Sealed scrolls:** written in `vault/scrolls/` (ignored by Git), sealed by `npm run seal` (AES-256-GCM, key from the answer by PBKDF2-SHA256 at 600,000 rounds), opened in the browser with the right words; nothing is sent anywhere and a wrong answer opens nothing. A device remembers scrolls it has opened. Glimpsed scrolls get a page at `/writing/scroll/<id>` (noindex, out of the sitemap and the feed); hidden scrolls get no page until phase 5 shelves them in the chambers. One **example** scroll is committed (answer: "open the example scroll"); it shows only on the dev server and in the preview build (`PUBLIC_SHOW_EXAMPLES=1`), never live.
  - **Share images** for every article and one for the whole site, drawn at build time (satori and resvg, `src/lib/og.ts`), so links look right on WhatsApp, LinkedIn and X. **RSS** at `/writing/rss.xml` (public articles only), a **sitemap** (sealed scrolls, thank-you, offline and 404 pages left out) and `robots.txt`.
  - **No browser editor** (Zacc, 18 November): articles are written on the laptop only.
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
| `src/styles/global.css` | Web tones, base type, cartouche buttons, `.course` sections cut at 51°50′, the cursors (`--zz-cur-*` variables) and glint, Rosetta overlay |
| `src/layouts/Base.astro` | Page shell: head, header, menu, footer, shared scripts |
| `src/components/` | `Header`, `CrossSection` (rail, bar, menu dialog), `Hero`, `Services`, `GlyphSeam`, `WorkHall` (home preview of featured cases), `AIBand`, `Process`, `CallToAction`, `Footer` (moon phase), `PageStub` |
| `src/content/writing/*.md`, `src/lib/writing.ts` | Public articles; the shared helpers (lists, reading time, topic next steps) |
| `src/pages/writing/index.astro`, `[slug].astro`, `scroll/[id].astro`, `rss.xml.ts` | The Writing index, the article page, a glimpsed scroll's page, the feed |
| `scripts/seal.mjs`, `src/scripts/unseal.ts`, `src/content/scrolls/` | Sealing on the laptop, opening in the browser, the sealed scrolls (only these are committed) |
| `src/lib/og.ts`, `src/pages/og/`, `src/assets/fonts/` | Share images drawn at build time, and the fonts they use |
| `src/components/Sigil.astro`, `src/scripts/signs.ts` | An article's sigil; spelling titles and names in the brand's signs |
| `src/scripts/hero.ts` | Rain, muon specks and the lamp (pause off screen; still frame for reduced motion, Save-Data and Quiet). The lamp (plan v1, Motion): on desktop a soft warm light follows the pointer across the hero, eased like something carried, and wherever it goes it reveals something: the signs inside the pyramid glow, dust hanging in the air catches the light (seen only in the lamplight), and the muon specks brighten as they pass through. The `.hero__lamp` element in `Hero.astro` is the glow in the air; the rain canvas carries the light on the stone; the muon canvas carries the dust. Off on touch, for reduced motion, Save-Data and Quiet |
| `src/scripts/rosetta.ts` | Headline translation from signs to English, once per visit |
| `src/scripts/cursor.ts` | The glint beside Thoth's eye (stage 4 only) |
| `src/scripts/seeker.ts`, `src/config/seeker.ts`, `scripts/seeker-check.mjs` | The seeker's depth: `reach(stage, key)` for chambers, the key checks, and the tool that makes a check |
| `public/cursors/` | The cursors (SVG, with PNG fallbacks): five glyphs, each as pointer, link and near-a-door, plus two text beams and the shut eye; drawn by `scripts/make-cursors.py`, PNGs by `scripts/cursor-pngs.py` |
| `docs/cursors/` | Zacc's original concepts and the ladder (`ladder.png`) |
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
| `src/pages/start/index.astro`, `start/thanks.astro`, `src/scripts/brief.ts` | The project brief and its cartouche ending |
| `src/pages/estimate.astro`, `src/scripts/estimate.ts` | The estimator |
| `src/pages/ai/readiness.astro`, `src/scripts/readiness.ts` | The AI readiness check |
| `src/components/PageHero.astro`, `Cartouche.astro` | The dark band at the top of inner pages; a name in a cartouche |
| `src/scripts/prefs.ts`, `modes.ts`, `src/styles/daylight.css` | When to keep still; the Daylight and Quiet switches; the Daylight theme |
| `functions/api/lead.ts`, `migrations/`, `wrangler.local.toml`, `.dev.vars.example` | The form back end, its database, and local testing (see README) |
| `public/manifest.webmanifest`, `public/sw.js`, `src/pages/offline.astro` | The installable site and offline reading |

Run it: see the README (`npm install`, `npm run brand`, `npm run dev`).

**The cursors:** set a cursor only through the variables in `global.css` (`var(--zz-cur-link)` and so on), never a bare `cursor: pointer`, so each stage, touch screens and high-contrast mode all work. Mark a hidden door with `data-door` (in phase 5, better added by script than written in the page, since the public can read the HTML). When a chamber opens, it calls `reach(stage, key)` from `src/scripts/seeker.ts` with a long random key it hands out (its sealing key, not the typed answer); put the key's check in `src/config/seeker.ts` with `node scripts/seeker-check.mjs <stage> <key>`, and keep the key itself sealed in `vault/`. To see every stage without keys: `npm run dev` and add `?seeker=0` to `4` to any address. To redraw: edit `scripts/make-cursors.py`, run it and `scripts/cursor-pngs.py` on `public/cursors`, and bump `VERSION` in `public/sw.js`. If the eye moves, move `AT_X`/`AT_Y` in `src/scripts/cursor.ts`. Cursors stay 32 px: Chrome drops larger ones near the edges of the window.

**To write an article:** add `src/content/writing/<slug>.md` (the file name becomes the address). Front matter: `title`, `summary` (one or two sentences, quoted), `date` (2026-11-20), `topic` (`building`, `ai`, `data` or `notes`), optional `tags`, `sigil` (three signs; made from the title when left out), `updated` and `draft: true` (dev server only). Write plainly (brand voice rules). Put a side note in `<aside>…</aside>` on its own lines. `npm run check` validates it; the share image, feed and sitemap follow by themselves.

**To write a sealed scroll:** add `vault/scrolls/<name>.md` on the laptop with `title`, `answer`, `kind` (`glimpsed` or `hidden`), `chamber` (for hidden ones), `date`, then the text. Run `npm run seal`; commit only what appears in `src/content/scrolls/`. Changing the answer or the file name gives the scroll a new address; `npm run seal -- --prune` removes old copies. Keep long answers for anything personal: a short one can be guessed. Never commit `vault/`.

**To add a case study:** put its screenshots in `src/assets/cases/<slug>/`, copy an existing file in `src/content/work/`, fill in the front matter (set `featured: true` to show it on the home page, `order` for its place), and write the story below it. Quote any list item that contains a colon. `npm run check` validates it.

## 5. Phases

| Phase | Scope | Status |
|---|---|---|
| 1. Foundation and signature UI | Astro, brand sync, tokens, cross-section navigation, home page (capstone, rain, muon specks, Rosetta reveal); cursors redrawn 18 Nov | Done (PR #1, merged); cursors PR #4 + ladder follow-up |
| 2. Work | Hall of Records page, case-study template, eight case studies with screenshots, portcullis transitions | Done (PR #2, merged) |
| 3. Selling pages | Services, AI for business, How we work, About, Privacy, Start a project + form back end; estimator, AI readiness check, Daylight/Quiet modes, installable | Done (PR #3, merged) |
| 4. Writing | Index, article page, sigils, share images, RSS, sitemap, sealed and glimpsed scrolls; first three articles (no browser editor: Zacc, 18 Nov) | Built, in PR |
| 5. The Inner Pyramid (next) | Map, instruments, chambers, thresholds, time/place doors, sealing; each chamber calls `reach()` and marks its doors with `data-door` (the cursor ladder is already built); Two Truths, living sky, voice door, empty coffer, cartouche keepsake, hidden pixels | Not started |
| 6. Polish and launch | Speed, accessibility, search, analytics, domain, launch | Not started |
| 7. After launch | Proposals, portal, demos, Kiswahili, Workshop, seekers' lights, collective door (3 seekers), muon game, dated scrolls, physical keys, AR; paid features built but off | Not started |

## 6. Next steps

1. Zacc reviews the cursor PR (with a mouse, `npm run dev`, then `?seeker=1` to `4` on any page; rest on a page at 4 to see the glint), and answers the open questions below (the price bands matter most).
2. Zacc connects the repo to Cloudflare Pages and sets up the form back end, following the README: D1 database and binding, Turnstile widget and keys, a Resend API key, `LEAD_TO_EMAIL`. Then send a test brief from the preview link.
3. Once the domain is bought and verified in Resend: set `LEAD_FROM_EMAIL` and switch `CLIENT_EMAILS` on, so visitors get a confirmation and their readiness result.
4. Zacc reads the three articles and the phase 4 PR (the preview shows the example scroll: open it with "open the example scroll").
5. Phase 5, the Inner Pyramid: the map, instruments, chambers, the eight thresholds, time and place doors, and sealing for chambers (reusing `npm run seal`); hidden scrolls shelved in the Grand Gallery.

## 7. Open questions for Zacc

- **Cursors:** is the order of the ladder right (Djed, Scarab, Ankh, Thoth), and does each stage sit at the right chamber?
- **KES price bands** for the estimator (`src/config/pricing.ts`, `price` per kind of project). Until then it shows timelines only.
- **Budget choices** in the brief form are proposals (under 100,000; 100,000 to 300,000; 300,000 to 750,000; 750,000 to 2,000,000; over 2,000,000; not sure yet). Confirm or change.
- **Typical lengths** on the Services page and in the estimator are proposals from the portfolio. Confirm or change.
- **Privacy notice:** confirm 12 months for keeping briefs, and have a lawyer read it before launch. Also check whether ZaccZee Tech must register with the ODPC as a data controller (registration is not required below KES 5 million turnover with fewer than 10 employees, unless the processing is in a listed category).
- **Booking link:** a free Cal.com (or similar) page, if wanted, set as `PUBLIC_BOOKING_URL`.
- **About page:** check the founder story (written from the repositories). Added 18 Nov at Zacc's request: daily Linux work (Arch Linux built from scratch) and two certificates, each linked to the issuer's own page (Google Data Analytics on Coursera, February 2026; Responsive Web Design on freeCodeCamp, May 2023). The certificate PDF is not published; the Coursera link verifies it.
- Still open from before: the city shown on the site; what may be said about WorldQuant BRAIN work; which domain to buy.
