# Portfolio

The source for Harsh Dave's personal site, published at `harsh.bet`. A single-page portfolio covering experience, research, projects, and background.

## Structure

- `src/content.ts` — all page content (experience, research, projects) in typed data
- `src/App.tsx` — the view and layout
- `src/styles.css` — styling and light/dark themes
- `public/DROP-IMAGES.txt` — filenames for a portrait and project captures

Content is data-driven: edit `src/content.ts` to update what the site shows.

## Versions

Alternate designs live beside the main page and share `src/content.ts`:

- `/portfolio/v0/` — a frozen build of the site as of December 2026 (`public/v0`, tag `snapshot-2026-12-11`)
- `/portfolio/v1/` Genome · `/v2/` Posterior · `/v3/` Terminal · `/v4/` Sportsbook · `/v5/` Acid-fast

Each version is an entry page (`v1/index.html` …) with its code in `versions/`. A switcher at the bottom of each page moves between them.

## Development

```sh
npm ci
npm run typecheck
npm run build
```

Everything lives on one page, so navigation is plain in-page anchor links and no server rewrite is needed on GitHub Pages. The Pages workflow builds and deploys from `main`.
