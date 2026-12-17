# Docs site

The public documentation website of the Baroni Design System, published to GitHub Pages by `.github/workflows/docs.yml` on every push to `main`.

- No framework: page modules in `src/pages/` return HTML strings; `build.js` wraps them in the layout (`src/lib/layout.js`) and writes static files to `site/dist`.
- Vite bundles one client script (`src/client/main.js`): fonts, `tokens.css`, the real components from `packages/components/src` and the page behaviors (theme, density, search, copy buttons).
- Live examples use the real components, so they always match the code. API tables, token tables, color scales and the icon list are generated from `component.json`, the token manifest and `icon-names.ts`.
- The site is styled only with Baroni semantic tokens.
- Agent files: `llms.txt`, `api/tokens.manifest.json` and `api/components/<tag>.json`.

## Commands

| Command | What it does |
|---|---|
| `npm run docs:build` | Builds tokens and the site into `site/dist` |
| `npm run docs:preview` | Serves `site/dist` on http://localhost:4173 |

Set `SITE_BASE=/baroni-ds/` to build for a sub-path (the workflow sets it from GitHub Pages).

## Adding a page

1. Create `src/pages/<group>/<name>.js` exporting `description` and `body()` (and `meta` for components).
2. Add it to `src/nav.js`.
3. For a new component, use `referenceSections('<tag>')` so the API, accessibility, tokens and Figma sections come from its `component.json`.

Content is English only and follows `docs/guidelines/writing.md`.
