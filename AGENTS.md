# AGENTS.md: working on the Baroni Design System

Instructions for AI agents (and humans) changing or consuming this repository. These rules are mandatory, whichever agent or person does the work.

**Before you change anything,** read:

1. `docs/decisions.md`: every decision and its reason. It wins over everything else.
2. `docs/guidelines/`: how to work on [tokens](docs/guidelines/tokens.md), [components](docs/guidelines/components.md), [accessibility](docs/guidelines/accessibility.md), [Figma](docs/guidelines/figma.md) and [writing](docs/guidelines/writing.md), with do/don't examples.
3. The closest existing example: `packages/components/src/atoms/baroni-button/` is the reference component.

## Rules

- **English only** in code, tokens and docs.
- **Free and open-source tools only.** No paid services.
- **Tokens are the source of truth.** Edit DTCG JSON in `packages/tokens/src/`, never the generated `dist/` files or `src/primitive/color.json` (generated from `baroni.config.json`).
- **Three tiers.** Primitive → semantic → component. Components and component tokens use only semantic or component tokens, never primitives (a test enforces this).
- **8pt grid.** Spacing, sizes, radius and line-heights are multiples of 8. 4 and 2 are the only smaller steps (1px only for hairlines), so 12, 20, 28, 36 and 44 are off the grid. Font sizes are free. Tests enforce this (D134).
- **T-shirt names** for semantic sizes: `3xs 2xs xs sm md lg xl 2xl 3xl`.
- **Colors in OKLCH**, inside the sRGB gamut. Any new foreground/background pair goes into `packages/tokens/contrast-pairs.json`; the tests check WCAG AA (4.5:1 text, 3:1 UI).
- **Web Components** with Lit and Shadow DOM, extending `BaroniElement`. Customization order: tokens, then slots, then CSS parts. Form fields are form-associated custom elements.
- **CSS logical properties** (`margin-inline`, `padding-block`, `inset-inline-start`...) everywhere, for RTL.
- **Baroni Icons is read-only.** Consume the pinned CDN font; never modify the icons project.
- **No hardcoded values in components.** No hex/rgb/oklch colors, no px/rem/ms values, no primitive tokens, no `!important`. A test enforces this. The only escape hatch is `/* baroni-allow: <reason> */` at the end of the line, for values no token can express; never for colors.
- **Every component** lives in `src/<level>/baroni-<name>/` with `<name>.ts`, `index.ts` and `component.json`, and has a story, a Playwright test, an export, a README row and a Figma page. Its JSDoc and `component.json` describe the same API. A test enforces this.
- **Accessibility AA.** Native elements inside the shadow root, visible focus on `:focus-visible`, an accessible name for every control, nothing identified by color alone, controls at least 24px high.
- **Figma follows code.** Never edit variables in Figma. After any token change, run `npm run figma:export` and the sync scripts (see `docs/guidelines/figma.md`).
- **Do not invent decisions.** A new design choice (new variant, new token family, new dependency, a change to a rule) is proposed to Ney and recorded in `docs/decisions.md` before or with the code.
- **Never weaken a test to make it pass.** Fix the code or the tokens. If a rule is wrong, change the decision first.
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
    test/                 Vitest: grid, tiers, modes, contrast, palette, target size
  components/             @neybarao/baroni-components (Lit)
    src/shared/           BaroniElement base class (focus ring, .sr-only)
    src/motion/           ready-made animations: motion.css, revealOnScroll(), animate(), motion.json (spec)
    src/atoms|molecules|organisms/baroni-<name>/
    test/                 Vitest: conventions (tokens only, logical CSS, component.json, contrast coverage)
    scripts/figma/        scripts that build each component page in Figma
stories/foundations/      Storybook foundations pages
stories/components/       one story file per component
docs/guidelines/          how-to guides and the list of automated checks
tests/e2e/                Playwright: CSS behavior in a real browser + Storybook smoke test
tests/site/               Playwright: regression tests of the public website, run before every deploy
site/                     public docs website (GitHub Pages); pages in site/src/pages, see site/README.md
```

## Commands

| Command | What it does |
|---|---|
| `npm run palette` | Regenerates the color scales from `baroni.config.json` |
| `npm run build:tokens` | Builds `packages/tokens/dist` (CSS + manifest) |
| `npm run figma:export` | Writes the Figma sync scripts to `packages/tokens/dist/figma` (see docs/tokens.md) |
| `npm test` | Builds tokens and runs the unit tests |
| `npm run test:e2e` | Builds Storybook and runs the Playwright tests (set `CHROME_PATH` to use an installed Chrome) |
| `npm run test:site` | Builds the docs website and runs its regression tests (`tests/site/`, see `site/README.md`) |
| `npm run storybook` | Opens Storybook on http://localhost:6006 |
| `npm run typecheck` | Type-checks the components |
| `npm run docs:build` | Builds the docs website into `site/dist` (`npm run docs:preview` serves it) |

## Using the tokens

- CSS: `@neybarao/baroni-tokens/tokens.css`. Variables are prefixed `--baroni-`.
- Themes: `data-theme="light|dark"` on any element; without it, the OS setting decides.
- Density: `data-density="compact|default|comfortable"` on any element.
- Machine-readable list of every token (CSS variable, tier, type, value per mode, DTCG source): `@neybarao/baroni-tokens/manifest.json`.

## Definition of done

A change is done only when:

- `npm test`, `npm run typecheck` and `npm run test:e2e` pass (CI runs them on every push to `main`);
- `npm run test:site` passes if the site or a component changed (it runs before every deploy);
- docs, `component.json` and the decision log match the code;
- Figma is synced if tokens or components changed;
- the docs website page exists for a new component (`site/src/pages/components/`, listed in `site/src/nav.js`);
- a changeset exists if a package changed.
