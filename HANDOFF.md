# Handoff: ZaccZee Tech website

Read this first in any new session about this repository. It says where the work stands, the rules that hold, and what comes next. **Update it after every change** (Zacc's rule, 17 November 2026).

## 1. What this is

The company website for ZaccZee Tech: a portfolio that wins clients for app builds and AI adoption, with a hidden labyrinth (the Inner Pyramid) for keen-eyed visitors. Owner: Zacc (Zaddock Ogada Anyona). He works on one laptop (Lenovo T470s, Arch Linux) and an Android tablet.

- Plans, decision record and mock-ups: [`docs/plans/`](docs/plans) — start with [`DECISIONS.md`](docs/plans/DECISIONS.md).
- Case-study screenshots and what may be published: [`docs/screenshots/`](docs/screenshots).
- Brand: private repo `anyonaZ/zacc-zee-brand` (logos, Verdigris colours, Space Grotesk + Inter, voice rules, `contact.yml`).

## 2. Rules that hold

- **Public pages speak plainly.** The mystery lives only in the logo, the tagline, visual details and the labyrinth. A client never has to solve a riddle.
- **No running costs for now.** Free plans only. Paid features (Ask ZaccZee, the Guardian, M-Pesa deposits on proposals) may be built but must ship **switched off**. A free-tier limit switches a feature off for the day rather than creating a bill.
- **Contact details come from `contact.yml`** in the brand repo, never typed into this repo. WhatsApp uses the phone number there.
- **Hidden content is never committed in plain text.** It lives in `vault/` (ignored by Git) and is encrypted before commit.
- **Brand:** ten Verdigris colours unchanged, plus five web tones (Abyss, Verdigris Glow, Lichen, Electrum, Patina Glass). One gold element per screen; on the home hero that is the gilded capstone. Logo files are never recoloured; one logo per screen.
- **Every effect has a plain fallback** (reduced motion, data saving, no JavaScript, screen readers).
- **Work happens on branches with a pull request for Zacc to merge.** Keep this file current in every PR.

## 3. State (17 November 2026)

- Plans approved (v2 in full except postponed repo fixes; addendum's free features). See `DECISIONS.md`.
- Docs merged to `main`: plans, mock-ups, screenshots.
- Branch `phase-1-foundation`: decision updates, CRM screenshots re-branded (Switchlink's logo and name replaced by a ZaccZee logo and "Field Sales CRM"), HYPOLAB tablet screenshots added. **Phase 1 build in progress.**

## 4. Phases

| Phase | Scope | Status |
|---|---|---|
| 1. Foundation and signature UI | Astro, brand sync, tokens, cross-section navigation, home page (capstone, rain, muon specks, Rosetta reveal) | In progress |
| 2. Work | Hall of Records, case studies with screenshots | Not started |
| 3. Selling pages | Services, AI for business, How we work, About, Start a project + form back end; estimator, AI readiness check, Daylight/Quiet modes, installable | Not started |
| 4. Writing | Index, article page, sigils, share images, RSS, Keystatic editor, sealed scrolls; first three articles | Not started |
| 5. The Inner Pyramid | Map, instruments, chambers, thresholds, time/place doors, sealing; Two Truths, living sky, voice door, empty coffer, cartouche keepsake, hidden pixels | Not started |
| 6. Polish and launch | Speed, accessibility, search, analytics, domain, launch | Not started |
| 7. After launch | Proposals, portal, demos, Kiswahili, Workshop, seekers' lights, collective door (3 seekers), muon game, dated scrolls, physical keys, AR; paid features built but off | Not started |

## 5. Open questions for Zacc

City shown on the site; what may be said about WorldQuant BRAIN work; KES price bands for the estimator; which domain to buy.
