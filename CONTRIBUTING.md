# Contributing to Nepali Registry

Thanks for helping improve Nepali Registry.

## Suggesting a link

The quickest way to add a missing government website is the "Submit a link" card on [nepaliregistry.com](https://nepaliregistry.com). Every suggestion is reviewed before it appears.

## Reporting a problem

Open an issue with what you did, what you expected and what happened. For display problems, include your browser, screen width, theme and language. For a search problem, include the exact query and the office you expected.

## Making a change

1. Fork the repository and create a branch from `main`.
2. Install dependencies with `npm ci` on Node.js 22.19 or later.
3. Run `npm run dev` while you work.
4. Run the checks below.
5. Open a pull request against `main` that explains what changed and how you tested it. Include screenshots for visual changes.

## Checks

```bash
npm run lint
npm run build
```

Also run these when they apply:

- **Search:** `npm run eval:search` and `npm run eval:search -- --set short`.
- **Submissions:** start `npm run dev:worker`, then run `REVIEW_SECRET=... npm run test:submissions`. See the [README](README.md#link-submissions).
- **Language switching or layout:** start `npm run preview`, then run `npm run test:lang`.

## Guidelines

- **Both languages.** Add every interface string in English and Nepali in `src/i18n.ts`, and check both.
- **Layout.** Check widths from 320px up, in light and dark themes.
- **Accessibility.** Use semantic elements, keep controls keyboard operable, and respect `prefers-reduced-motion`.
- **Data.** Add only verified official domains. Give each fact in `src/data/facts.ts` a source URL and the date you checked it.
- **Sitemap.** The build rewrites `public/sitemap.xml`, including `/ne` language URLs. Commit it when a page is added or removed.
- **Database changes.** Add a new numbered file in `migrations/` and leave applied migrations unchanged.
- **Secrets.** Keep local secrets in `.dev.vars`, which Git ignores. Never commit `REVIEW_SECRET` or other credentials.
- **Commits.** Use [Conventional Commits](https://www.conventionalcommits.org/), such as `fix(search): ...` or `docs: ...`.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
