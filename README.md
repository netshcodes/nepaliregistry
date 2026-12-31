# Nepali Registry

A fast, bilingual (English / नेपाली) directory of official Government of Nepal websites. Search in English, Devanagari, or romanized Nepali (`malpot`, `nagarikta`, `loksewa`) and go straight to the right `.gov.np` portal.

Nepali Registry ([nepaliregistry.com](https://nepaliregistry.com)) is an independent project. It is not affiliated with the Government of Nepal.

## Features

- **Search in three scripts.** The registry search box and the command bar (`/` or `Ctrl/⌘ K`) combine fuzzy keyword matching with an office classifier, so both short keywords and full questions find the right office.
- **Local government map.** Select a province, district, municipality or ward, or look up an old VDC or municipal ward from 2011 or 2014. Each result links to its local government's website.
- **Directory.** Category tabs with live counts (Ministries, Departments & agencies, Constitutional & Judicial Bodies, Provincial Governments, Bookmarked), a category sheet on small screens, and arrow-key grid navigation.
- **Office pages.** Each office has a page at `/registry/<id>` with its online services, related subdomain sites, and the date it was last verified.
- **Online services.** Services link straight to their application pages. Search shows them separately from offices, and service cards carry illustrations and sourced facts such as required documents, fees and processing time.
- **Link submissions.** Visitors can suggest a missing `.gov.np` link. Suggestions stay private until they are reviewed and approved.
- **Bookmarks and copy.** Bookmarks persist in `localStorage`, and toasts confirm copy and bookmark actions.
- **Light and dark themes.** Follows the system setting by default, with a manual toggle.
- **Accessible.** Full keyboard support, focus trapping in dialogs, visible focus rings, and `prefers-reduced-motion` support.

## Pages

| Route | Page |
| --- | --- |
| `/` | Homepage with search, the registry and the submission card |
| `/ne`, `/ne/registry/<id>`, `/ne/method` | The same pages in Nepali |
| `/registry/<id>` | Office page |
| `/map`, `/ne/map` | Local government map and historical address lookup |
| `/method` | How It Works |
| `/review` | Private review queue for submissions |

Subdomain portals and services redirect to the office page that lists them.

## Data

- `src/data/portals.ts` lists 85 portals, 75 of which have their own office page. Each entry records how its domain was verified:
  - `http`: answered an HTTP or HTTPS request from outside Nepal.
  - `dns`: resolves in public DNS and has a recent Internet Archive snapshot. Many government sites hosted at the national data centre block traffic from outside Nepal.
- `src/data/services.ts` lists 15 online services and the office that runs each one.
- `src/data/checks.ts` holds the latest check status and date for each portal.
- `src/data/facts.ts` holds facts about services. A fact is shown only when it has a source URL and a checked date.
- `src/data/serviceArt.ts` maps services to the WebP illustrations in `public/service-art/`.

No placeholder or guessed domains are included.

## Local government map

Open `/map` and select a region on the map or in the list. The search accepts English and Nepali names. The URL preserves selections, including old addresses. For example, `/map#old=2011&district=Kathmandu&area=Kirtipur+N.P.&ward=17` shows the mapping to Kirtipur Ward 9. The map draws present-day destinations. Selecting a former VDC highlights the wards it overlaps.

The [map data notes](scripts/map/README.md) cover credits, limitations, rebuilding layers and identifying reused copies.

## Search

Keyword matching lives in `src/lib/fuzzy.ts`. It folds romanization variants (`chh`/`ch`, `sh`/`s`, aspirates, `v`/`w`) and Devanagari vowel forms, and tolerates typos.

`src/lib/fusion.ts` combines those results with a classifier that predicts which office a query is about:

- The classifier is a TF-IDF model over character n-grams (3 to 5) with multinomial logistic regression across 75 offices. `src/lib/classifier/model.json` holds the weights and `src/lib/classifier/scorer.ts` runs it in the browser.
- The model loads as a separate chunk, about 74 KB gzipped, the first time search is used. Until then, and if loading fails, search uses keywords alone.
- Results are ranked with reciprocal rank fusion (`k = 60`). Exact matches of an office name, acronym or keyword stay on top.
- The classifier is used only when its top prediction is at least 0.15. The query also needs at least two known n-grams, and either 20% of its n-grams must be known or the top prediction must lead the next by 0.46.

`npm run eval:search` compares keyword-only and fused search on the held-out queries in `scripts/search-eval/`. Add `-- --set short` for the short-query set or `-- --details` for each query.

## Stack

React 19, TypeScript and Vite on the front end, served by a Cloudflare Worker with a D1 database for submissions. GSAP with ScrollTrigger handles scroll-linked motion, and Motion handles springs, layout and dialog transitions. Fonts are self-hosted through Fontsource.

## Setup

You need Node.js 22.19 or later.

```bash
npm ci
npm run dev   # http://localhost:5173
```

The Vite dev server serves the site only. To try link submissions locally, run the Worker as described under [Link submissions](#link-submissions).

## Build and checks

```bash
npm run build       # type-check, build and prerender into dist/
npm run preview     # serve dist/ on http://localhost:4173
npm run lint
npm run test:map     # validate map layers, historical destinations and domain formats
npm run test:map-ui  # run against preview, using the same BASE and CHROME as test:lang
npm run eval:search
```

The build prerenders every public page to static HTML (`src/entry-server.tsx` and `scripts/prerender.mjs`), including Nepali URLs under `/ne`, and writes `sitemap.xml` with hreflang alternates. Each page gets its own title, description, canonical URL, Open Graph tags and JSON-LD.

`npm run test:lang` checks language switching in Chrome against a running preview. Set `BASE` to change the address and `CHROME` to point at your Chrome binary.

## Deploy

Cloudflare Workers Builds deploys `main` to production. Other branches get a preview build. `wrangler.jsonc` configures the Worker, the static assets in `dist/` and the D1 binding.

To deploy by hand:

```bash
npm run build
npm run deploy
```

## Link submissions

Visitors can submit a missing `.gov.np` link from the card below the registry. Submissions stay private: only the owner sees them at `/review`, where each one can be approved or rejected. An approved link joins the directory and search.

The API is a Cloudflare Worker (`worker/index.ts`) that serves `/api/*` next to the static site and stores submissions in D1 (`migrations/`).

- Only plain `http(s)` links to a host under `.gov.np` are accepted. Credentials, ports, escapes and non-ASCII or punycode hosts are refused.
- The hostname must have an A, AAAA or CNAME record, checked over DNS-over-HTTPS with a timeout. If the lookup fails, the visitor is asked to try again.
- Links already in `src/data/portals.ts`, `src/data/services.ts` or approved submissions are refused. A repeat of a pending or rejected link is not stored again.
- Spam protection: a hidden honeypot field, a signed single-use form token with a minimum fill time, a same-origin check, and rate limits per visitor (5 an hour, 10 a day) and overall (60 an hour). Visitor addresses are stored only as keyed hashes.
- Review endpoints need the `REVIEW_SECRET` Worker secret (at least 24 characters).

### Local

```bash
cp .dev.vars.example .dev.vars   # set REVIEW_SECRET
npm run build
npm run dev:worker               # http://localhost:8787, applies local migrations
```

In another terminal:

```bash
REVIEW_SECRET=... npm run test:submissions
```

The test needs network access for DNS lookups and adds rows to the local database. If it runs out of unused test hosts, delete `.wrangler/state` and restart `npm run dev:worker`.

### Cloudflare setup

For a new deployment:

```bash
npx wrangler login
npx wrangler d1 create nepaliregistry-submissions --location apac
# Put the returned database_id in wrangler.jsonc.
npx wrangler d1 migrations apply DB --remote
npx wrangler secret put REVIEW_SECRET
```

Run `npx wrangler d1 migrations apply DB --remote` again whenever a new file is added to `migrations/`. Deploys do not apply migrations.

Branch previews use the empty `previews` block in `wrangler.jsonc`, so they have no database. The submissions API answers `503 unavailable` there.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
