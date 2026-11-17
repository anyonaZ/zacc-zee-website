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
- **Budgets:** home page JavaScript under 60 KB compressed (now about 3 KB); WCAG 2.1 AA (axe-core finds no violations on Home, Work and all eight case studies).
- **Work happens on branches with a pull request for Zacc to merge.** Keep this file current in every PR.

## 3. State (17 November 2026)

- Plans approved; see `DECISIONS.md` (latest answers: domain in budget, paid features built but off, first three articles chosen, shared door needs 3 seekers, CRM shown without Switchlink's identity).
- `main`: plans, mock-ups, screenshots and **phase 1** (merged in PR #1): Astro 7 site, brand sync, home page with the pyramid hero, cross-section menu, eye cursor, footer moon, placeholder pages.
- Branch `phase-2-work` (PR open): **phase 2 built**:
  - Case studies are a content collection: one Markdown file each in `src/content/work/`, schema in `src/content.config.ts`.
  - Eight case studies: i12farm, Field-sales CRM, Research AI agents, Alpha Harness Lean, HYPOLAB, Biz Metrics, Point of sale, Lead-generation websites. Written from the repositories; no invented outcomes.
  - `/work`: the Hall of Records with all eight as stone records, sector filters (hidden without JavaScript, so everything shows), torch lighting, and a "From the lab" note on licence-plate detection.
  - `/work/<slug>`: case-study page with a dark header (facts, stack, cover in a device frame), a papyrus reading area with an "At a glance" panel, a screens gallery in phone, tablet and desktop frames, notes and credits, and a link to the next record.
  - The home page's Hall of Records now reads the featured case studies from the collection.
  - Portcullis page transitions: CSS-only cross-document view transitions, off for reduced motion.
  - Drawings stand in where there are no screenshots (Research AI agents, Biz Metrics).
- The private preview artifact ("ZaccZee Tech website: preview") now holds every page with working links.
- Not yet done: deployment to Cloudflare Pages (needs Zacc's Cloudflare account); the animated logo (the hero uses the clean logo with our own canvas rain).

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
| `src/styles/global.css` | Web tones, base type, cartouche buttons, `.course` sections cut at 51°50′, eye cursor, Rosetta overlay |
| `src/layouts/Base.astro` | Page shell: head, header, menu, footer, shared scripts |
| `src/components/` | `Header`, `CrossSection` (rail, bar, menu dialog), `Hero`, `Services`, `GlyphSeam`, `WorkHall` (home preview of featured cases), `AIBand`, `Process`, `CallToAction`, `Footer` (moon phase), `PageStub` |
| `src/scripts/hero.ts` | Rain and muon specks (pause off screen; still frame for reduced motion and Save-Data) |
| `src/scripts/rosetta.ts` | Headline translation from signs to English, once per visit |
| `src/scripts/cursor.ts` | Eye cursor |
| `src/content.config.ts` | The `work` collection schema and the Work page filters |
| `src/content/work/*.md` | One case study per file: facts, outcomes, images, links, then the story in Markdown |
| `src/assets/cases/<slug>/` | Case-study screenshots (optimised to WebP at build) |
| `src/pages/work/index.astro`, `src/pages/work/[slug].astro` | The Hall of Records and the case-study page |
| `src/components/Stela.astro`, `Frame.astro`, `Diagram.astro` | A stone record, a device frame for screenshots, and the stand-in drawings |
| `src/scripts/hall.ts` | Torch lighting and filters for the Hall of Records |
| `public/brand/`, `public/fonts/` | Synced logos and icons; the hieroglyph font subset and its licence |

Run it: see the README (`npm install`, `npm run brand`, `npm run dev`).

**To add a case study:** put its screenshots in `src/assets/cases/<slug>/`, copy an existing file in `src/content/work/`, fill in the front matter (set `featured: true` to show it on the home page, `order` for its place), and write the story below it. Quote any list item that contains a colon. `npm run check` validates it.

## 5. Phases

| Phase | Scope | Status |
|---|---|---|
| 1. Foundation and signature UI | Astro, brand sync, tokens, cross-section navigation, home page (capstone, rain, muon specks, Rosetta reveal) | Done (PR #1, merged) |
| 2. Work | Hall of Records page, case-study template, eight case studies with screenshots, portcullis transitions | Built, in PR |
| 3. Selling pages (next) | Services, AI for business, How we work, About, Start a project + form back end; estimator, AI readiness check, Daylight/Quiet modes, installable | Not started |
| 4. Writing | Index, article page, sigils, share images, RSS, Keystatic editor, sealed scrolls; first three articles | Not started |
| 5. The Inner Pyramid | Map, instruments, chambers, thresholds, time/place doors, sealing; Two Truths, living sky, voice door, empty coffer, cartouche keepsake, hidden pixels | Not started |
| 6. Polish and launch | Speed, accessibility, search, analytics, domain, launch | Not started |
| 7. After launch | Proposals, portal, demos, Kiswahili, Workshop, seekers' lights, collective door (3 seekers), muon game, dated scrolls, physical keys, AR; paid features built but off | Not started |

## 6. Next steps

1. Zacc reviews the preview and merges the phase 2 PR.
2. Zacc connects the repo to Cloudflare Pages (settings in the README) so every PR gets a live preview link.
3. Phase 3: Services, AI for business, How we work, About, Start a project with the form back end (free tiers: Turnstile, D1, Resend), the estimator, the AI readiness check, Daylight and Quiet modes, and the installable site.

## 7. Open questions for Zacc

City shown on the site; what may be said about WorldQuant BRAIN work; KES price bands for the estimator; which domain to buy.
