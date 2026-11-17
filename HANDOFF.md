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
- **Budgets:** home page JavaScript under 60 KB compressed (now about 2.7 KB); WCAG 2.1 AA (axe-core finds no violations on Home, a stub page, Privacy and 404).
- **Work happens on branches with a pull request for Zacc to merge.** Keep this file current in every PR.

## 3. State (17 November 2026)

- Plans approved; see `DECISIONS.md` (latest answers: domain in budget, paid features built but off, first three articles chosen, shared door needs 3 seekers, CRM shown without Switchlink's identity).
- `main`: plans, mock-ups, screenshots.
- Branch `phase-1-foundation` (PR open): decision updates, re-branded CRM screenshots, HYPOLAB tablet screenshots, and **phase 1 built**:
  - Astro 7 static site, brand sync script, fonts self-hosted (Inter, Space Grotesk, a 7 KB hieroglyph subset).
  - Home page: hero with the survey-drawn pyramid, gilded capstone, hieroglyph rain inside the pyramid (columns spell Zaddock, Ogada, Anyona; a rare gold column), muon specks, the 51°50′ angle and ground line, and the Rosetta reveal on the headline; services; glyph seam; Hall of Records preview with four real screenshots and torch lighting; AI band; How we work; call to action; footer with the live moon phase.
  - Cross-section navigation: rail on wide screens, bottom bar on phones, full-screen cross-section dialog.
  - Eye cursor on desktop.
  - Placeholder pages for Work, Services, AI for business, Writing, How we work, About, Start a project and Privacy (each offers WhatsApp and email), and a 404 page.
- A private preview of the home page was published for Zacc as a claude.ai artifact (links inside it are disabled).
- Not yet done: deployment to Cloudflare Pages (needs Zacc's Cloudflare account), the portcullis page transitions (moved to phase 2), the animated logo (the hero uses the clean logo with our own canvas rain).

## 4. How the code is laid out

| Path | What it holds |
|---|---|
| `scripts/sync-brand.mjs` | Copies logos, icons and colour tokens from the brand repo; writes `.env.local` from `contact.yml` |
| `src/config/site.ts` | Site name, tagline, contact details from `PUBLIC_CONTACT_*` (placeholders if empty), WhatsApp link |
| `src/config/nav.ts` | The public pages in order (each is a course in the cross-section menu) |
| `src/styles/global.css` | Web tones, base type, cartouche buttons, `.course` sections cut at 51°50′, eye cursor, Rosetta overlay |
| `src/layouts/Base.astro` | Page shell: head, header, menu, footer, shared scripts |
| `src/components/` | `Header`, `CrossSection` (rail, bar, menu dialog), `Hero`, `Services`, `GlyphSeam`, `WorkHall`, `AIBand`, `Process`, `CallToAction`, `Footer` (moon phase), `PageStub` |
| `src/scripts/hero.ts` | Rain and muon specks (pause off screen; still frame for reduced motion and Save-Data) |
| `src/scripts/rosetta.ts` | Headline translation from signs to English, once per visit |
| `src/scripts/cursor.ts` | Eye cursor |
| `src/assets/work/` | Screenshots used on the home page (optimised to WebP at build) |
| `public/brand/`, `public/fonts/` | Synced logos and icons; the hieroglyph font subset and its licence |

Run it: see the README (`npm install`, `npm run brand`, `npm run dev`).

## 5. Phases

| Phase | Scope | Status |
|---|---|---|
| 1. Foundation and signature UI | Astro, brand sync, tokens, cross-section navigation, home page (capstone, rain, muon specks, Rosetta reveal) | Built, in PR |
| 2. Work | Hall of Records page, case-study template, eight case studies with screenshots, portcullis transitions | Next |
| 3. Selling pages | Services, AI for business, How we work, About, Start a project + form back end; estimator, AI readiness check, Daylight/Quiet modes, installable | Not started |
| 4. Writing | Index, article page, sigils, share images, RSS, Keystatic editor, sealed scrolls; first three articles | Not started |
| 5. The Inner Pyramid | Map, instruments, chambers, thresholds, time/place doors, sealing; Two Truths, living sky, voice door, empty coffer, cartouche keepsake, hidden pixels | Not started |
| 6. Polish and launch | Speed, accessibility, search, analytics, domain, launch | Not started |
| 7. After launch | Proposals, portal, demos, Kiswahili, Workshop, seekers' lights, collective door (3 seekers), muon game, dated scrolls, physical keys, AR; paid features built but off | Not started |

## 6. Next steps

1. Zacc reviews the preview and merges the phase 1 PR.
2. Zacc connects the repo to Cloudflare Pages (settings in the README) so every PR gets a live preview link.
3. Phase 2: the Work page and case studies.

## 7. Open questions for Zacc

City shown on the site; what may be said about WorldQuant BRAIN work; KES price bands for the estimator; which domain to buy.
