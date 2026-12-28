# Nepali Registry

A fast, bilingual (English / नेपाली) directory of official Government of Nepal websites. Search in English, Devanagari, or romanized Nepali (`malpot`, `nagarikta`, `loksewa`) and jump straight to the right `.gov.np` portal.

Nepali Registry ([nepaliregistry.com](https://nepaliregistry.com)) is an independent project. It is not affiliated with the Government of Nepal.

## Features

- **Command bar search.** Press `/` or `Ctrl/⌘ K`. Fuzzy matching folds romanization variants (`chh`/`ch`, `sh`/`s`, aspirates, `v`/`w`) and Devanagari vowel forms, and tolerates typos.
- **"I need to…" strip.** One-tap shortcuts for passports, PAN/tax, driving licences, Lok Sewa, land records, and visas.
- **Directory.** Filter tabs with live counts (Ministries, Departments & agencies, Constitutional & Judicial Bodies, Provincial Governments, Bookmarked), plus an inline filter and arrow-key grid navigation.
- **Bookmarks and copy.** Bookmarks persist in `localStorage`, and toasts confirm copy and bookmark actions.
- **Light and dark themes.** Follows the system setting by default, with a manual toggle.
- **Accessible.** Full keyboard support, focus trapping in dialogs, visible focus rings, and `prefers-reduced-motion` support.

## Data

`src/data/portals.ts` lists 85 portals. Each entry records how its domain was verified:

- `http`: answered an HTTP or HTTPS request from outside Nepal.
- `dns`: resolves in public DNS and has a recent Internet Archive snapshot. Many government sites hosted at the national data centre block traffic from outside Nepal.

No placeholder or guessed domains are included.

## Stack

React 19, TypeScript, and Vite. GSAP with ScrollTrigger handles scroll-linked motion, and Motion handles springs, layout, and dialog transitions; Motion's features are lazy-loaded. Fonts are self-hosted through Fontsource.

The production build prerenders the page to static HTML (`src/entry-server.tsx` and `scripts/prerender.mjs`), so content and the hero intro appear before JavaScript loads.

## Development

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check, build, prerender into dist/
npm run preview   # serve dist/
npm run lint
```

## Link submissions

Visitors can submit a missing `.gov.np` link from the card below the registry. Submissions stay private: only the owner sees them at `/review`, and a link becomes public once it is approved and joins the directory.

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
npm run dev:worker               # http://localhost:8787
REVIEW_SECRET=... npm run test:submissions
```

### Cloudflare setup

```bash
npx wrangler d1 create nepaliregistry-submissions --location apac
# Put the returned database_id in wrangler.jsonc.
npx wrangler d1 migrations apply nepaliregistry-submissions --remote
npx wrangler secret put REVIEW_SECRET
```

Branch previews use the empty `previews` block in `wrangler.jsonc`, so they have no database. The submissions API answers `503 unavailable` there.
