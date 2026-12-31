# Tokens

Source: `packages/tokens/src/`, in the W3C Design Tokens Community Group (DTCG) format (`$value`, `$type`, `$description`). Built with Style Dictionary to CSS custom properties (rem) and a JSON manifest.

## Tiers

| Tier | Examples | Used by |
|---|---|---|
| Primitive | `color.brand.600`, `dimension.16`, `font.size.14`, `duration.150` | Semantic tokens only |
| Semantic | `color.text.primary`, `space.md`, `radius.lg`, `elevation.sm`, `control.height.md` | Components, apps |
| Component | `button.height.md`, `input.color.border`, `focus-ring.color` | One component |

How to add or change tokens: [guidelines/tokens.md](guidelines/tokens.md).

CSS names follow the token path: `space.md` → `--baroni-space-md`.

## Families

| Family | Tokens | Notes |
|---|---|---|
| Color | `color.background.*`, `color.text.*`, `color.border.*`, `color.brand.*`, `color.feedback.{danger,success,warning,info}.*` | Light and dark modes. OKLCH, inside sRGB. |
| Palettes | `color.{brand,neutral,danger,success,warning,info}.{50..950}` | Generated from seed colors in `baroni.config.json`. |
| Spacing | `space.{none,3xs,2xs,xs,sm,md,lg,xl,2xl,3xl}` | 0, 2, 4, 8, 8, 16, 24, 32, 48, 64 px. `sm` is deprecated (same as `xs`, D134). |
| Radius | `radius.{none,xs,sm,md,lg,xl,2xl,full}` | 0, 2, 4, 8, 16, 24, 32 px, pill |
| Border width | `border-width.{sm,md}` | 1px (kept in px), 2px |
| Typography | `font.family.{sans,mono}`, `text.{xs..6xl}.{size,line-height}`, `text.weight.*`, `heading.{h1..h6}.*` | Geist, Geist Mono. Sizes 12 to 60px; line-heights multiples of 8. |
| Control (density) | `control.height.{xs,sm,md,lg}`, `control.padding-inline.*`, `control.gap` | Compact, default, comfortable modes. |
| Elevation | `elevation.{none,xs,sm,md,lg,xl}` | Stronger in dark mode. |
| Motion | `motion.duration.{instant,xs..2xl}`, `motion.easing.{standard,enter,exit,linear,spring}`, `motion.distance.{sm,md,lg}`, `motion.stagger.{sm,md}`, `motion.loop.{default,reduced}` | Durations and stagger become 0ms with `prefers-reduced-motion`. `motion.loop` (750 / 1500ms) is for essential progress loops such as spinners: it is not zeroed, components switch to `reduced` instead. |
| Breakpoints | `breakpoint.{sm,md,lg,xl,2xl}` | 640, 768, 1024, 1280, 1536 px, mobile-first. |
| Z-index | `z-index.{base,dropdown,sticky,overlay,modal,toast,tooltip}` | 0, 1000 to 1500. |

## Modes

- **Theme:** `color.*.light.json` / `color.*.dark.json` and `elevation.*`. Selected with `data-theme` or the OS setting.
- **Density:** `density.{compact,default,comfortable}.json`. Selected with `data-density`. Density swaps control heights, paddings and gaps to other steps of the 8pt scale instead of multiplying them by a factor, so every size stays on the grid. Figma gets the same three modes as variable modes.
- Component tokens are re-declared on every element with `data-theme` or `data-density`, so a nested section updates its components too.

## Brand theming

1. Change the seed colors in `packages/tokens/baroni.config.json` (any CSS color: hex, `oklch()`...). `"pin": true` puts the exact seed on its closest step.
2. Run `npm run palette`, then `npm test`. The contrast tests show whether the new brand still meets WCAG AA.

Consumers can also override any primitive at runtime, for example `:root { --baroni-color-brand-600: oklch(0.55 0.2 150); }`.

## Accessibility checks

`packages/tokens/contrast-pairs.json` lists every foreground/background pair that must meet WCAG AA: 4.5:1 for text (1.4.3) and 3:1 for borders and focus indicators that identify controls (1.4.11). `test/contrast.test.js` checks all of them in both themes. Disabled text is exempt by WCAG and is not listed.

## Figma

The repository is the source of truth (D26). Figma is updated from here, never edited by hand.

Figma file: [Baroni DS](https://www.figma.com/design/kVUJuRmBMUv9cCo6FH87Eo/Baroni-DS). First sync: 2026-12-17.

| Collection | Modes | Content |
| --- | --- | --- |
| Primitives | Value | Raw scales (color, dimension, font weight). Hidden from property pickers (no scopes). |
| Density | Default, Compact, Comfortable | Control heights, paddings and gaps that change per density. |
| Theme | Light, Dark | Semantic colors and shadow layers that change per theme. Aliases Primitives. |
| Semantic | Value | Mode-independent semantic tokens (space, radius, typography, motion, z-index, breakpoints). |
| Component | Value | Component tokens (button, input, focus ring). Alias Semantic, Theme and Density. |

Plus effect styles `elevation/xs..xl` (bound to the Theme shadow variables) and text styles for every `text.*` and `heading.*` token (bound to the typography variables).

Every variable has explicit scopes and WEB code syntax `var(--baroni-…)`, so Dev Mode shows the CSS name. Colors are converted from OKLCH to sRGB, dimensions stay in px, durations in ms. Easing curves are STRING variables (Figma has no easing type).

### How to re-sync

1. `npm run figma:export` builds the tokens and writes `packages/tokens/dist/figma/run-1..6-*.js`.
2. An agent with the Figma MCP runs those scripts in order with `use_figma` on the Baroni DS file.
3. The scripts upsert by name: they create missing variables and styles and update values, aliases, scopes and code syntax. They never delete. Variables that exist in Figma but not in the repo are listed as `extra` in the result, for a person to review.

### Icons in Figma

The icon font cannot be drawn by Figma, so the **Icon** page holds SVG copies of the Baroni Icons as `Glyph/line/*`, `Glyph/duotone/*` and `Glyph/filled/*` components, plus the `Icon` component (Size xs to xl, bound to `icon/size/*`, with a `Glyph` instance swap). Outlines and fills are bound to `color/text/primary`, the duotone fill opacity to `icon/duotone-opacity`. To add icons, extend `packages/components/scripts/figma/icon-glyphs.plugin.js` and run it with the Figma MCP (filled glyphs: `icon-glyphs-filled.plugin.js`, then `icon-glyphs-filled-extra.plugin.js` for icons added later; from Milestone 4 on, `icon-glyphs-m4.plugin.js` adds new names in all three styles at once). Every glyph now exists in all three styles.

### Components in Figma

Each component has its own page, built by a script in `packages/components/scripts/figma/` and bound to the component variables, so the Theme and Density modes switch it like the code. Button: `button.plugin.js` builds the 90 variants (Variant × State × Size); they are then combined into the `Button` set with Label, Icon start and Icon end properties. `button-icon-only.plugin.js` then adds the `Icon only` property: 72 square variants (every variant but Link) with the label hidden and the start icon shown, 162 variants in all.

Form fields: `form-field.plugin.js` builds the **Text field**, **Textarea** and **Select** pages (define `FIELD_KIND` before running; State × Size, 15 variants each, bound to `input/*`). `choice.plugin.js` builds the **Checkbox** (45 variants), **Switch** (30) and **Radio** (30, plus the **Radio group** set with Vertical and Horizontal orientation) pages (define `CHOICE_KIND`; State × Interaction × Size, bound to `choice/*`). Each script rebuilds its page's component sets when run again. The check and dash marks are vectors drawn like the inline SVG in code.

Badge: `badge.plugin.js` builds the **Badge** page: Variant (6) × Appearance (2) × Size (2) = 24 variants bound to `badge/*`, with Label, Icon and Glyph (instance swap) properties. Alert: `alert.plugin.js` builds the **Alert** page: 5 variants bound to `alert/*`, with Heading, Show heading, Message, Dismissible and Show actions properties. Tooltip: `tooltip.plugin.js` builds the **Tooltip** page: the bubble (Text property) and an example above a button. Popover: `popover.plugin.js` builds the **Popover** page: the panel (Content property) and an example with checkboxes under a button. Dropdown menu: `dropdown-menu.plugin.js` builds the **Dropdown menu** page: the **Menu item** set (Variant × State, 6 variants, Label, Icon and Glyph properties), the **Dropdown menu** panel made of Menu item instances, and an example under a button. Modal: `modal.plugin.js` builds the **Modal** page: Size (3) variants bound to `modal/*`, with Heading, Close and Footer properties, and an example over the backdrop. Toast: `toast.plugin.js` builds the **Toast** page: Variant (5) bound to `toast/*`, with Heading, Show heading, Message and Show action properties, and a stack in the bottom-end corner as an example. Tabs: `tabs.plugin.js` builds the **Tabs** page: the **Tab** set (State × Icon, bound to `tabs/tab/*`, Label and Glyph properties) and the **Tabs** list made of Tab instances over the divider, with a panel example. Breadcrumb: `breadcrumb.plugin.js` builds the **Breadcrumb** page: the **Breadcrumb item** set (State × Separator × Icon, bound to `breadcrumb/*`, Label property) and the **Breadcrumb** trail made of item instances. Card: `card.plugin.js` builds the **Card** page: Variant (3) bound to `card/*`, with Heading, Body, Show media and Show footer properties. Avatar: `avatar.plugin.js` builds the **Avatar** page: Type (Image, Initials, Icon) × Size (5) × Shape (2) = 30 variants bound to `avatar/*`, plus an **Avatar group** set (Size sm/md/lg × Overflow) built from Avatar instances. Progress: `progress.plugin.js` builds the **Progress** page: Variant (4) × Size (2) × Value (0, 25, 50, 75, 100, Indeterminate) = 48 variants bound to `progress/*`, with Label, Show label and Show value properties, plus a **Spinner** set (Size xs–xl). Skeleton: `skeleton.plugin.js` builds the **Skeleton** page: Shape (Text 1 line, Text 3 lines, Rect, Circle) bound to `skeleton/*`. Empty state: `empty-state.plugin.js` builds the **Empty state** page: Size (sm, md) bound to `empty-state/*`, with Heading, Body, Show icon and Show actions properties. Accordion: `accordion.plugin.js` builds the **Accordion** page: an **Accordion item** set (State Default/Hover/Disabled × Open) bound to `accordion/*`, with Heading and Content properties, and an **Accordion** component stacking three items. Pagination: `pagination.plugin.js` builds the **Pagination** page: a **Pagination item** set (Kind Page/Previous/Next × State) bound to `pagination/*` and a **Pagination** set (Type Numbers, Compact) built from item instances. Table: `table.plugin.js` builds the **Table** page: **Table header cell** (Sort × Align) and **Table cell** (Align) sets bound to `table/*`, and a **Table** set (Size × Style Plain/Striped/Bordered) made of their instances. Glyphs arrow-up, arrow-down and unfold-more were added to the Icon page for it. Drawer: `drawer.plugin.js` builds the **Drawer** page: a **Drawer** set (Placement End, Start, Bottom) bound to the shared `modal/*` variables, plus End and Bottom examples over the backdrop. Tabs: `tabs.plugin.js` now builds the **Tab** set with Style (Underline, Pill) and Orientation (Horizontal, Vertical), 40 variants, and the **Tabs** set with the same two properties. Dropdown menu: the **Menu item** set gains Type (Normal, Checkbox off/on, Radio off/on) and the page shows a checkable menu; glyphs checkbox, checkbox-blank, radio, radio-checked and more-horizontal were added to the Icon page. Breadcrumb: the page now has a **Breadcrumb more** component (the menu button of a collapsed trail) and the **Breadcrumb** set with Collapsed (False, True). Divider: `divider.plugin.js` builds the **Divider** page: Orientation (Horizontal, Vertical) × Strong = 4 variants bound to `divider/*`, with Show label and Label properties on the horizontal ones. Tag: `tag.plugin.js` builds the **Tag** page: Variant (2) × Size (2) × State (Default, Disabled) × Removable = 16 variants bound to `tag/*`, with Label, Icon and Glyph properties. Segmented control: `segmented-control.plugin.js` builds the **Segmented control** page: the **Segment** set (State × Size, 12 variants, Label, Icon and Glyph properties) and the **Segmented control** set (Size sm/md/lg) made of Segment instances in a track bound to `segmented/*`. Slider: `slider.plugin.js` builds the **Slider** page: State (Default, Disabled, Error) × Value (0–100 in quarters) = 15 variants bound to `slider/*` and `input/*`, with Label and Show value properties. Combobox: `combobox.plugin.js` builds the **Combobox** page: the field set (State Default/Focus/Filled/Disabled/Error × Size sm/md/lg, 15 variants bound to `input/*`, Label and Value properties), the **Combobox option** set (Default, Active, Selected, Disabled, bound to `menu/item/*` and `combobox/*`) and an open example over a listbox panel. File upload: `file-upload.plugin.js` builds the **File upload** page: the **File upload item** set (Default, Error, bound to `file-upload/item/*`, Name and Meta properties) and the **File upload** set (State Default/Dragging/Disabled/Error, bound to `file-upload/dropzone/*`, `button/*` and `input/*`, Label and Show list properties). Number field: `number-field.plugin.js` builds the **Number field** page: State (Default/Focus/Filled/Disabled/Error) × Size (sm/md/lg) = 15 variants, the field bound to `input/*` and the decrease and increase buttons to `number-field/stepper/*`, with Label and Value properties. Dropdown menu: the page also shows a submenu example (a highlighted submenu item with its chevron and the submenu panel beside it).
