# NepalRegistry

A fast, bilingual (English / नेपाली) directory of official Government of Nepal websites. Search in English, Devanagari, or romanised Nepali (`malpot`, `nagarikta`, `loksewa`) and jump straight to the right `.gov.np` portal.

NepalRegistry is an independent project. It is not operated by, affiliated with, or endorsed by the Government of Nepal.

## Features

- **Command palette.** Press `/` or `Ctrl/⌘ K`. Fuzzy matching folds romanisation variants (`chh`/`ch`, `sh`/`s`, aspirates, `v`/`w`) and Devanagari vowel forms, and tolerates typos. `Enter` opens, `Shift Enter` copies, `Alt Enter` bookmarks.
- **"I need to…" bento.** One-tap shortcuts for passports, PAN/tax, driving licences, Lok Sewa, land records, and visas.
- **Registry.** Tabs with live counts (Ministries, Citizen Services, Constitutional & Judicial, Provincial Governments, Bookmarked), an inline filter, and arrow-key grid navigation. `B` bookmarks and `C` copies the focused portal.
- **Bookmarks and copy.** Bookmarks persist in `localStorage`, and toasts confirm copy and bookmark actions.
- **Light and dark themes.** Follows the system setting by default, with an animated toggle.
- **Accessible.** Semantic landmarks, full keyboard support, focus trapping in the palette, visible focus rings, and `prefers-reduced-motion` support.

## Data

`src/data/portals.ts` lists 74 portals. Each entry records how its domain was verified:

- `http`: answered over HTTPS from outside Nepal. These carry the **Verified .gov.np** seal.
- `dns`: resolves in public DNS and has a recent Internet Archive snapshot. Many government sites hosted at the national data centre block traffic from outside Nepal, so these are labelled **DNS-listed**.

No placeholder or guessed domains are included.

## Stack

Next.js (App Router, static export), React 19, TypeScript, Tailwind CSS 4, Framer Motion, and Lucide icons. Fonts load through `next/font`: Instrument Serif and Noto Serif Devanagari for display, Plus Jakarta Sans and Noto Sans Devanagari for UI, and JetBrains Mono for URLs and shortcuts.

The page is prerendered to static HTML in `out/`, and the hero intro runs in CSS so it plays before JavaScript loads.

## Development

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static export into out/
npm start          # serve out/ on http://localhost:4173
npm run typecheck
npm run lint
```
