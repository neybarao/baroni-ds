# Plan

Status: **approved 2026-12-17, in development.** Steps 1 and 2 are done, including the first Figma Variables sync. Decision numbers refer to [decisions.md](decisions.md).

## Step 1. Foundation (done)

- Monorepo layout: a tokens package, a components package and docs.
- Tooling, free and open-source only: Style Dictionary, Lit, Storybook, Vitest and Playwright (D33).
- Naming conventions for tokens, components, attributes and events.
- Agent-first conventions (for example `AGENTS.md` and a component manifest).
- Consistency guidelines (`AGENTS.md`, `docs/guidelines/`) enforced by automated tests (D51, added 2026-12-17).
- Atomic Design folder structure.
- Versioning: SemVer, automated changelog, deprecation policy of at least one major version (D34).
- Browser target: last 2 versions of modern browsers, no OKLCH fallback (D35).

## Step 2. Tokens (done)

- Source of truth: JSON files in this repository, W3C DTCG format (D26).
- Primitive and semantic colors, light and dark modes, in OKLCH.
- Brand theming: editable primitives and an OKLCH generator that builds a 50 to 950 scale from one brand color (D32).
- Typography (Geist, Geist Mono; D10, D30), spacing, radius, elevation `xs` to `xl` (D40), breakpoints (D38), motion (D39) and named z-index layers (D41).
- Three tiers: primitive, semantic and component tokens; components use only semantic and component tokens (D19).
- T-shirt size scales (`2xs` to `2xl`) on an 8pt grid with 4 and 2 as smaller steps, line-heights included (D20, D22, D134).
- Build step (Style Dictionary) that converts px token values to rem for code (D23).
- Density modes: compact, default, comfortable (D24).
- Sync from the repository to Figma Variables and styles with `npm run figma:export` plus the Figma MCP (D26). First sync done 2026-12-17.

## Step 3. Milestone 1 atoms

- `<baroni-icon>` (done 2026-12-17, D47, D48): Baroni Icons font from a pinned jsDelivr version (v38), ligature names, accessibility handling, token-driven size, color and weight (D28, D29). Tested in Chromium, Firefox and WebKit on every push to main.
- Buttons (done 2026-12-17, D49, D50): primary, secondary, tertiary, ghost and link, with all states. Tested in Chromium, Firefox and WebKit on every push to main.
- All form elements, as form-associated custom elements (D36, D53). Done (code, docs, tests and Figma pages): text field, textarea, checkbox, switch, radio group, select (2026-12-17).
- Shadow DOM; customization through tokens, then slots, then CSS parts (D36).
- CSS logical properties, translatable strings with English default, mirrored directional icons in RTL (D42).
- WCAG AA, with automated contrast checks (D37).
- Documentation website in `site/`, published to GitHub Pages (D57, 2026-12-17).
- Delivered in Figma and in code. Each Figma component links to its docs and names its tag; Code Connect only if it proves available on the Professional plan (D27).

## Step 4. Milestone 2 components (done 2026-12-18, D58)

Order: badge (done 2026-12-18, D59), alert (done 2026-12-18, D60), tooltip (done 2026-12-18, D61), popover (done 2026-12-18, D62), dropdown menu (done 2026-12-18, D63), modal (done 2026-12-18, D64), toast (done 2026-12-18, D65), tabs (done 2026-12-18, D66), breadcrumb (done 2026-12-18, D67). Each one is delivered in code, tests, Figma and the docs website. Overlays use the Popover API, CSS anchor positioning and `<dialog>`, with no new dependency.

## Step 5. Milestone 3 components (done 2026-12-22, D68)

Order: card (done 2026-12-22, D69), avatar (done 2026-12-22, D70), progress (done 2026-12-22, D71), skeleton (done 2026-12-22, D72), empty state (done 2026-12-22, D73), accordion (done 2026-12-22, D74), pagination (done 2026-12-22, D75), table (done 2026-12-22, D76). Each one is delivered in code, tests, Figma and the docs website. Then the Milestone 2 variations listed as later work (drawer (done 2026-12-22, D77), pill and vertical tabs (done 2026-12-22, D78), collapsing breadcrumb (done 2026-12-22, D80), checkable menu items (done 2026-12-22, D79)).

## Step 6. Milestone 4 components (done 2026-12-22, D81)

Order: divider (done 2026-12-22, D82), tag (done 2026-12-22, D83), segmented control (done 2026-12-22, D84), slider (done 2026-12-22, D85), combobox (done 2026-12-22, D86), file upload (done 2026-12-22, D87). Each one is delivered in code, tests, Figma and the docs website.

## Step 7. Milestone 5 components (done, D88)

Order: number field (done 2026-12-22, D89), nested submenus (done 2026-12-22, D90), date picker and calendar (done 2026-12-22, D91), data grid (done 2026-12-22, D92). Each one is delivered in code, tests, Figma and the docs website.

## Step 8. Milestone 6 components (done 2026-12-22, D93)

Order: range slider (done 2026-12-22, D94), multi-select combobox (done 2026-12-22, D95), date range picker (done 2026-12-22, D96), data grid range selection (done 2026-12-22, D97). Each one is delivered in code, tests, Figma and the docs website.

## Step 9. Milestone 7 follow-ups (done 2026-12-22, D98)

Order: slider tick marks (done 2026-12-22, D99), combobox option groups (done 2026-12-22, D100), file upload per-file progress (done 2026-12-22, D101), data grid column resizing (done 2026-12-22, D102), two months in the date range picker (done 2026-12-22, D103). Each one is delivered in code, tests, Figma (where it changes the look) and the docs website.

## Step 10. Milestone 8 (done, D105)

Order: file upload thumbnails (done 2026-12-22, D106), combobox options loaded from a server (done 2026-12-22, D107), data grid cell editing (done 2026-12-22, D108), data grid virtualization for long lists (done 2026-12-22, D109). Milestone 8 is complete. Each one is delivered in code, tests, Figma (where it changes the look) and the docs website.

## Step 11. Milestone 9 (done, D110)

Order: stepper (done 2026-12-22, D111), time field (done 2026-12-22, D112), tree view (done 2026-12-22, D113), side navigation (done 2026-12-22, D114). Milestone 9 is complete. Each one is delivered in code, tests, Figma and the docs website.

## Step 12. Milestone 10 (done, D115)

Order: command menu (done 2026-12-22, D116), layout primitives (stack, grid, container; done 2026-12-22, D117), app header (done 2026-12-22, D118), context menu (done 2026-12-22, D119). Milestone 10 is complete. Each one is delivered in code, tests, Figma and the docs website.

## Step 13. Docs and distribution

- Documentation in this GitHub repository.
- Private, versioned package on GitHub Packages (D31).

## Open questions

1. **Commercial license model:** which license the system will be sold under. Ney decides closer to launch.
2. ~~**Brand color**~~: closed 2026-12-22 (D104). The brand color is `#6855d7`, the Baroni Icons accent color.

### To verify during development

- Code Connect availability on the Figma Professional plan (D27).
- ~~Geist and Geist Mono licenses for commercial use (D10, D12, D30).~~ Verified: SIL Open Font License 1.1.
- ~~Baroni Icons font rendering in Safari and Firefox (D29).~~ Verified: Playwright tests load the Baroni Icons fonts and check glyph rendering in Chromium, Firefox and WebKit (Safari's engine).
