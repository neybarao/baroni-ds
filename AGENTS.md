# AGENTS.md: working on the Baroni Design System

Instructions for AI agents (and humans) changing or consuming this repository. Read `docs/decisions.md` first: it is the source of truth for every decision.

## Rules

- **English only** in code, tokens and docs.
- **Free and open-source tools only.** No paid services.
- **Tokens are the source of truth.** Edit DTCG JSON in `packages/tokens/src/`, never the generated `dist/` files or `src/primitive/color.json` (generated from `baroni.config.json`).
- **Three tiers.** Primitive → semantic → component. Components and component tokens use only semantic or component tokens, never primitives (a test enforces this).
- **Base-4 grid.** Spacing, sizes and radius are multiples of 4 (2 is the only half-step, 1px only for hairlines). Line-heights are always multiples of 4. Tests enforce this.
- **T-shirt names** for semantic sizes: `3xs 2xs xs sm md lg xl 2xl 3xl`.
- **Colors in OKLCH**, inside the sRGB gamut. Any new foreground/background pair goes into `packages/tokens/contrast-pairs.json`; the tests check WCAG AA (4.5:1 text, 3:1 UI).
- **Web Components** with Lit and Shadow DOM, extending `BaroniElement`. Customization order: tokens, then slots, then CSS parts. Form fields are form-associated custom elements.
- **CSS logical properties** (`margin-inline`, `padding-block`, `inset-inline-start`...) everywhere, for RTL.
- **Baroni Icons is read-only.** Consume the pinned CDN font; never modify the icons project.
- **Git:** push directly to `main`. Do not open pull requests.
- **Versioning:** SemVer with Changesets. Add a changeset (`npm run changeset`) for every change to a package. Deprecate for at least one major before removing.

## Layout

```
packages/
  tokens/                 @neybarao/baroni-tokens
    baroni.config.json    brand theming input (seed colors)
    src/primitive/        raw values (color.json is generated)
    src/semantic/         meaning; *.light/dark.json and density.*.json are modes
    src/component/        per-component decisions
    contrast-pairs.json   WCAG AA pairs checked in tests
    scripts/              palette generator and Style Dictionary build
    test/                 Vitest: grid, tiers, modes, contrast, palette
  components/             @neybarao/baroni-components (Lit)
    src/shared/           BaroniElement base class
    src/atoms|molecules|organisms/
stories/foundations/      Storybook foundations pages
tests/e2e/                Playwright: CSS behavior in a real browser + Storybook smoke test
```

## Commands

| Command | What it does |
|---|---|
| `npm run palette` | Regenerates the color scales from `baroni.config.json` |
| `npm run build:tokens` | Builds `packages/tokens/dist` (CSS + manifest) |
| `npm run figma:export` | Writes the Figma sync scripts to `packages/tokens/dist/figma` (see docs/tokens.md) |
| `npm test` | Builds tokens and runs the unit tests |
| `npm run test:e2e` | Builds Storybook and runs the Playwright tests (set `CHROME_PATH` to use an installed Chrome) |
| `npm run storybook` | Opens Storybook on http://localhost:6006 |
| `npm run typecheck` | Type-checks the components |

## Using the tokens

- CSS: `@neybarao/baroni-tokens/tokens.css`. Variables are prefixed `--baroni-`.
- Themes: `data-theme="light|dark"` on any element; without it, the OS setting decides.
- Density: `data-density="compact|default|comfortable"` on any element.
- Machine-readable list of every token (CSS variable, tier, type, value per mode, DTCG source): `@neybarao/baroni-tokens/manifest.json`.
