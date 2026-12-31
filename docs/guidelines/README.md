# Guidelines

How to build the Baroni Design System so it stays consistent over time, whoever does the work: Ney, another person, or any AI agent (Claude, Codex, Cursor...).

- [`AGENTS.md`](../../AGENTS.md) holds the short, mandatory rules. Read it first.
- [`docs/decisions.md`](../decisions.md) holds the reasons (the "why"). These guidelines hold the "how".
- When a guideline and a decision disagree, the decision log wins. Fix the guideline in the same commit.

| Guide | Covers |
| --- | --- |
| [Tokens](tokens.md) | Tiers, naming, grid, units, modes, adding or changing a token |
| [Components](components.md) | Folder layout, `component.json`, API conventions, CSS rules, states, tests |
| [Accessibility](accessibility.md) | WCAG AA, contrast pairs, keyboard and focus, names, motion, RTL |
| [Figma](figma.md) | Syncing variables, building component pages, keeping Figma and code linked |
| [Writing](writing.md) | Docs, decision log, commit messages, changesets, component strings |

## What is enforced automatically

Text can be ignored; a failing test cannot. These checks run in CI on every push to `main` (`npm test`, `npm run typecheck`, `npm run test:e2e`). A change is not done until they pass.

| Rule | Check |
| --- | --- |
| Tokens use the DTCG format, one definition per token, the same tokens in every mode | `packages/tokens/test/tokens.test.js` |
| 8pt grid (4 and 2 as smaller steps) for spacing, sizes, radius and line-heights, in every token and density; px → rem | `packages/tokens/test/tokens.test.js`; website CSS: `site/test/site.test.js` |
| Component tokens reference semantic or component tokens, never primitives | `packages/tokens/test/tokens.test.js` |
| Control heights are at least 24px in every density (target size) | `packages/tokens/test/tokens.test.js` |
| Every color pair in `contrast-pairs.json` meets WCAG AA in light and dark | `packages/tokens/test/contrast.test.js` |
| Every component text color is covered by a contrast pair | `packages/components/test/conventions.test.js` |
| Component CSS uses only existing semantic/component tokens (no primitives, no unknown variables) | `packages/components/test/conventions.test.js` |
| No hardcoded colors, px, rem, ms or s values in component CSS | `packages/components/test/conventions.test.js` |
| Logical properties only (no `margin-left`, `width`, `top`, `text-align: left`...) | `packages/components/test/conventions.test.js` |
| No `!important` (except the shared `[hidden]` rule) | `packages/components/test/conventions.test.js` |
| Folder `baroni-<name>/` with `<name>.ts`, `index.ts`, `component.json`; extends `BaroniElement`; registers its tag | `packages/components/test/conventions.test.js` |
| `component.json` is complete and matches the JSDoc (`@attr`, `@cssprop`) and the token list | `packages/components/test/conventions.test.js` |
| Component is exported (`src/index.ts`, `package.json` exports), listed in its level README, has a story and a Playwright test | `packages/components/test/conventions.test.js` |
| Real browser behavior: themes, density, reduced motion, keyboard, forms | `tests/e2e/*.spec.js` |
| Public website: light and dark, playground, navigation, links, reference images | `tests/site/*.spec.js` |

### The escape hatch

A component CSS line that must break a rule ends with `/* baroni-allow: <reason> */`, for example the 1px box of the visually-hidden pattern. Use it only when no token can express the value, always give the reason, and never use it for colors. Reviewers (human or agent) should question every new one.

## Adding a rule

When a new convention is decided:

1. Record it in `docs/decisions.md`.
2. Add it to the right guide here, with a do/don't example.
3. If it can be checked by code, add a test, make the existing code pass, and list it in the table above.
4. If it is a hard rule that every agent must follow, add one line to `AGENTS.md`.
