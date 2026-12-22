# Figma guidelines

Decisions: D16, D26, D27, D44, D48, D50. File: [Baroni DS](https://www.figma.com/design/kVUJuRmBMUv9cCo6FH87Eo/Baroni-DS) (Professional plan). Full sync details: [docs/tokens.md](../tokens.md#figma).

## Rules

1. **Code is the source of truth.** Tokens are changed in the repository and synced to Figma. Never create or edit a variable by hand in Figma.
2. **Every token change is synced in the same piece of work.** Run `npm run figma:export`, then run `packages/tokens/dist/figma/run-1..6-*.js` in order with the Figma MCP (`use_figma`). The scripts upsert by name and never delete; review anything they report as `extra`.
3. **Every component exists in Figma and in code**, with the same name (`Button` ↔ `<baroni-button>`), the same variants, sizes and states, and the same property names in Title Case (`Variant`, `Size`, `State`, `Icon start`).
4. **Bind everything to variables.** Fills, strokes, text, padding, gap, height, radius, effects and typography use the Component, Semantic, Theme and Density variables, so theme and density modes switch the Figma component like the code. No raw values.
5. **One page per component**, built by a script in `packages/components/scripts/figma/<name>.plugin.js`, so it can be rebuilt. Commit the script.
6. **Link design and code.** Each component's description names its tag and links its `component.json`. Code Connect is not required (D27).
7. **Icons:** Figma cannot render the icon font, so use the `Glyph/*` SVG components on the Icon page. Add glyphs with `icon-glyphs.plugin.js` (filled: `icon-glyphs-filled.plugin.js` for the first 24, `icon-glyphs-filled-extra.plugin.js` for later ones; new icons from Milestone 4 on: `icon-glyphs-m4.plugin.js`, all three styles); never modify the Baroni Icons project.

## Naming in Figma

| Thing | Convention | Example |
| --- | --- | --- |
| Variable | token path with `/` | `button/primary/background/default` |
| Component set | Title Case, singular | `Button` |
| Variant property values | match code values, Title Case | `Primary`, `sm` |
| Text and effect styles | token path | `text/md`, `elevation/sm` |

## Checklist after a Figma change

- Light/Dark and Compact/Default/Comfortable modes switch the component correctly.
- No detached values (inspect a few layers in Dev Mode: they show `var(--baroni-…)`).
- `component.json` `figma` section matches the Figma properties.
