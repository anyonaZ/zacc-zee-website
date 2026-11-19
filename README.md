# ZaccZee Tech website

The company website for ZaccZee Tech: a portfolio that wins clients for app builds and AI adoption, with a hidden labyrinth inside it.

**Status:** phases 1 (foundation, home page), 2 (Work and case studies) 3 (selling pages, project form, estimator, AI readiness check, Daylight and Quiet modes, offline reading) and 4 (Writing: articles, sealed scrolls, share images, RSS) built; see [HANDOFF.md](HANDOFF.md) for where things stand.

- [HANDOFF.md](HANDOFF.md): read first. State, rules, structure and next steps.
- [docs/plans](docs/plans): the build plans, the decision record and the mock-ups. Start with [DECISIONS.md](docs/plans/DECISIONS.md).
- [docs/screenshots](docs/screenshots): project screenshots for the case studies, with notes on what may be published.

## Run it on your laptop

You need Node 22 or newer, and the private brand repository cloned **next to** this one:

```bash
git clone https://github.com/anyonaZ/zacc-zee-brand ../zacc-zee-brand
npm install
npm run brand     # copies logos and colours, writes contact details to .env.local
npm run dev       # http://localhost:4321
```

Other commands:

| Command | What it does |
|---|---|
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built site |
| `npm run check` | Type and template checks (site and form back end) |
| `npm run seal` | Seals the scrolls in `vault/scrolls/` and the chambers in `vault/chambers/` (see `docs/labyrinth/README.md`) |
| `npm run seal -- --example` | Seals the example chambers in `docs/labyrinth/example-vault/` |
| `npm run db:local` | Creates the leads database on your laptop (once) |
| `npm run dev:functions` | Builds the site and runs it with the form back end at http://localhost:8788 |
| `BRAND_DIR=/path npm run brand` | Uses a brand repository somewhere else |

Contact details never go into this repository. `npm run brand` writes them to `.env.local`, which Git ignores.

To try the project form on your laptop: copy `.dev.vars.example` to `.dev.vars`, run `npm run db:local` once, then `npm run dev:functions`. Briefs are saved in a local database; read them with `npx wrangler d1 execute zacczee-leads --local -c wrangler.local.toml --command "SELECT * FROM leads"`. With `RESEND_API_KEY` empty, no email is sent. The spam check (Turnstile) cannot be reached from every network; leave `TURNSTILE_SECRET_KEY` empty locally if it fails.

## Hosting (Cloudflare Pages, free plan)

- Build command `npm run build`, output folder `dist`, Node version 22.
- Environment variables, copied from `contact.yml` in the brand repo: `PUBLIC_CONTACT_COMPANY`, `PUBLIC_CONTACT_PHONE`, `PUBLIC_CONTACT_EMAIL`, `PUBLIC_CONTACT_FULL_NAME`, `PUBLIC_CONTACT_TITLE`, and when they are filled in, `PUBLIC_CONTACT_WHATSAPP`, `PUBLIC_CONTACT_WEBSITE`, `PUBLIC_CONTACT_ADDRESS`. Add `SITE_URL` once the domain is bought.

### The project form back end (all free plans)

The form posts to a Cloudflare Pages Function (`functions/api/lead.ts`). Set it up once:

1. **Database (D1):** `npx wrangler login`, then `npx wrangler d1 create zacczee-leads` and `npx wrangler d1 execute zacczee-leads --remote --file migrations/0001_leads.sql`. In the Pages project, under Settings → Bindings, add a **D1 database** binding named `DB` pointing to `zacczee-leads`. (There is no `wrangler.toml` on purpose: it would lock the dashboard settings and force the contact details into this repository. `wrangler.local.toml` is for the laptop only.)
2. **Spam check (Turnstile):** in the Cloudflare dashboard, add a Turnstile widget for the site's domain (and `*.pages.dev`). Put its site key in the variable `PUBLIC_TURNSTILE_SITE_KEY` and its secret in the secret `TURNSTILE_SECRET_KEY` (Settings → Variables and Secrets, for Production and Preview).
3. **Email (Resend, free plan):** create an API key and save it as the secret `RESEND_API_KEY`. Set `LEAD_TO_EMAIL` to the inbox that should receive briefs. Until a domain is verified in Resend, emails come from `onboarding@resend.dev` and can only go to the Resend account's own address, so make `LEAD_TO_EMAIL` that address.
4. **Emails to visitors** (a confirmation, and the readiness result) stay off until the domain is verified in Resend. Then set `LEAD_FROM_EMAIL` (for example `ZaccZee Tech <hello@your-domain>`) and `CLIENT_EMAILS` to `on`.
5. Optional: `IP_SALT` (any long random text, as a secret) and `PUBLIC_BOOKING_URL` (a free Cal.com or similar link; the thank-you page then offers "Book a 30-minute call" instead of WhatsApp).

Every brief is saved in D1 first, so none is lost if email fails or the free daily email limit is reached. Briefs older than 12 months are deleted automatically. To read them: `npx wrangler d1 execute zacczee-leads --remote --command "SELECT created_at, kind, name, email, summary FROM leads ORDER BY created_at DESC"`.

## Hidden content

Plain text for the labyrinth's chambers and sealed scrolls must never be committed. It lives in `vault/` on the author's laptop (ignored by Git) and is encrypted before anything reaches this repository.
