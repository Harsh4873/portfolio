# Portfolio

The source for Harsh Dave's personal site, published at `harsh.bet`: research, work, projects, and contact details on one page.

## Structure

- `src/content.ts`: all page content, in typed data
- `src/App.tsx` and `src/components/`: the page
- `src/styles.css`: styles
- `public/project-captures/`: one picture per project, drawn from its own data where it has some. `public/DROP-IMAGES.txt` lists the file names.

To change what the site says, edit `src/content.ts`.

## Modes

The page has three modes that share `src/content.ts`: Boring (the React page in `src/`), Research (a genome map, `modes/research`) and Sports (a game-day board, `modes/sports`). `src/modes.ts` loads a mode on first use and switches in place with a page transition. Use the floating mode button, press `M`, or link to `?mode=research` / `?mode=sports`.

## Development

```sh
npm ci
npm run typecheck
npm run build
```

Everything lives on one page, so navigation is plain in-page anchor links and no server rewrite is needed on GitHub Pages. The Pages workflow builds and deploys from `main`.
