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
