# ZaccZee Tech website

The company website for ZaccZee Tech: a portfolio that wins clients for app builds and AI adoption, with a hidden labyrinth inside it.

**Status:** phases 1 (foundation, home page) and 2 (Work and case studies) built; see [HANDOFF.md](HANDOFF.md) for where things stand.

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
| `npm run check` | Type and template checks |
| `BRAND_DIR=/path npm run brand` | Uses a brand repository somewhere else |

Contact details never go into this repository. `npm run brand` writes them to `.env.local`, which Git ignores.

## Hosting (Cloudflare Pages, free plan)

- Build command `npm run build`, output folder `dist`, Node version 22.
- Environment variables, copied from `contact.yml` in the brand repo: `PUBLIC_CONTACT_COMPANY`, `PUBLIC_CONTACT_PHONE`, `PUBLIC_CONTACT_EMAIL`, and when they are filled in, `PUBLIC_CONTACT_WHATSAPP`, `PUBLIC_CONTACT_WEBSITE`, `PUBLIC_CONTACT_ADDRESS`. Add `SITE_URL` once the domain is bought.

## Hidden content

Plain text for the labyrinth's chambers and sealed scrolls must never be committed. It lives in `vault/` on the author's laptop (ignored by Git) and is encrypted before anything reaches this repository.
