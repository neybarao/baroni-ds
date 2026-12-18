# Decision log

Each entry records a decision, its date and its status. Items marked **to verify** must be confirmed at official sources before they are relied on.

## 2026-12-14

| # | Topic | Decision | Status |
|---|-------|----------|--------|
| D1 | Platform scope | Web only: desktop, mobile web and PWA. No native apps, ever. | Decided |
| D2 | Starting point | Built from scratch. | Decided |
| D3 | Component technology | Web Components, for framework-agnostic use. | Decided |
| D4 | Styling | Pure CSS custom properties. Colors defined in OKLCH. | Decided |
| D5 | Token architecture | Layered: primitive tokens, then semantic tokens. Light and dark modes. (Extended to three tiers by D19.) | Decided |
| D6 | Token categories | Color, typography, spacing, radius, shadows, breakpoints, motion and z-index. All configurable. | Decided |
| D7 | Structure | Atomic Design (atoms, molecules, organisms, templates, pages). | Decided |
| D8 | Agent-first | The system ships machine-readable specs and docs for AI agents (for example `AGENTS.md` and a component manifest). Exact formats to be defined in the Foundation step. | Decided |
| D9 | Language | All code, tokens and documentation in English. | Decided |
| D10 | Typeface | Geist preferred, with Inter as the alternative. A custom typeface may replace it later. | Decided, license verified (D43) |
| D11 | Monospace typeface | A free monospace font. Resolved by D30 (Geist Mono). | Superseded by D30 |
| D12 | Font licensing | Fonts must be cleared for commercial use. Verified as SIL Open Font License 1.1 (D43). | Verified |
| D13 | Accessibility | Target WCAG level A to start. Replaced by D37 (WCAG AA). | Superseded by D37 |
| D14 | Documentation | Lives in this GitHub repository for now; a documentation website comes later. | Extended by D57 |
| D15 | Distribution | Private, versioned and licensed (the system will be monetized). Registry resolved by D31; commercial license model still open. | Decided, license open |
| D16 | Figma integration | The Figma file must be linked to the codebase. Approach refined by D27 (no dependency on Code Connect). | Decided, see D27 |
| D17 | Icons | Baroni Icons is a separate, parallel project. This repository consumes it and never modifies it. | Decided |
| D18 | Milestone 1 scope | Tokens, buttons (primary, secondary, tertiary, ghost, link; all states) and all form elements, delivered in Figma, code and docs. | Decided |

## 2026-12-15: Sizing and token tiers

| # | Topic | Decision | Status |
|---|-------|----------|--------|
| D19 | Token tiers | Three tiers: **primitive → semantic → component** (for example `button-padding-md`, `input-height-sm`, `card-padding-lg`). Values are contextual, not absolute. Components consume only semantic and component tokens, never primitives. Extends D5. | Decided |
| D20 | Size naming | T-shirt size names everywhere: `2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl` (about 5 to 7 steps per scale). Headings such as H1 and H2 may exist as aliases to sizes. | Decided |
| D21 | Base-4 grid | Spacing, heights, radius and line-height use a base-4 grid. `2` is allowed as a half-step for borders and fine details; avoid `6`. Larger steps grow faster: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. | Decided |
| D22 | Font sizes and line-heights | Font sizes may follow 12, 14, 16, 18, 20, 24 and up, but line-heights are always multiples of 4. | Decided |
| D23 | Units | Figma uses px. Code uses rem (px / 16), converted at build time from the token source. | Decided |
| D24 | Density modes | Compact, default and comfortable. Implemented as Figma variable modes and as a global code token that scales the primitives. | Decided |
| D25 | Brand theming | Proposed: primitives are also editable for brand theming. Confirmed by D32. | Superseded by D32 |

## 2026-12-17: Open items resolved

| # | Topic | Decision | Status |
|---|-------|----------|--------|
| D26 | Token source of truth | Token files in this repository are the source of truth, written as JSON in the W3C Design Tokens Community Group (DTCG) format. They sync automatically to Figma Variables through a script or plugin driven by the Figma MCP. Figma never edits tokens directly. | Decided |
| D27 | Figma plan and Code Connect | The Figma plan is Professional. Whether Code Connect works on Professional is unclear (**to verify**), so the system must not depend on it. Fallback: every Figma component links to its documentation and names its code tag (for example `<baroni-button>`). Code Connect is added later if it turns out to be available. | Decided |
| D28 | Icons delivery | Consume the Baroni Icons font (MIT license) from a pinned jsDelivr CDN version (v38 or later), wrapped in a `<baroni-icon>` component that uses ligature names, handles accessibility (decorative vs. labelled icons) and takes size, color and weight from tokens. | Decided |
| D29 | Icon font styles | Web fonts: Line, Filled and Duotone (COLR v0; fill color set with `@font-palette-values`), plus variable Stroke (`wght` 100 to 900, follows `font-weight`) and Duotone Base, stacked under Stroke for variable-weight duotone. Tested only in Chrome so far: Safari and Firefox must be tested during development. Extends D17: the icons project is never modified from here. | Decided, cross-browser **to verify** |
| D30 | Monospace typeface | Geist Mono, SIL Open Font License 1.1 (verified, D43). Resolves D11. | Decided |
| D31 | Package registry | GitHub Packages (private). The commercial license model is still open and will be decided by Ney closer to launch. | Decided, license open |
| D32 | Brand theming | Primitives are editable for brand theming. An OKLCH palette generator builds a full 50 to 950 scale from a single brand color. Confirms D25. | Decided |
| D33 | Tooling | Free and open-source tools only: Style Dictionary (token build), Lit (components), Storybook (component workshop), Vitest and Playwright (tests). No paid services (for example, no Chromatic). | Decided |
| D34 | Versioning | Semantic Versioning, automated changelog, and deprecations kept for at least one major version before removal. | Decided |
| D35 | Browser support | Modern browsers only (last 2 versions). No fallback for OKLCH colors. | Decided |
| D36 | Customization model | Components use Shadow DOM. Customization priority: tokens first, then slots, then CSS parts. Form fields are form-associated custom elements. | Decided |
| D37 | Accessibility | Target WCAG AA for the whole system, with automated contrast checks in tests. Replaces D13. | Decided |
| D38 | Breakpoint tokens | Mobile-first breakpoints: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536 (px). Values adjustable later. | Decided |
| D39 | Motion tokens | Duration and easing tokens. Components honor `prefers-reduced-motion`. Values adjustable later. | Decided |
| D40 | Elevation tokens | Elevation scale `xs` to `xl`, dark-mode aware. Values adjustable later. | Decided |
| D41 | Z-index tokens | Named layers: dropdown, sticky, overlay, modal, toast, tooltip. Values adjustable later. | Decided |
| D42 | Internationalization and RTL | CSS logical properties from day one. Component strings are translatable, with English as the default. Directional icons mirror in right-to-left layouts. | Decided |

## 2026-12-17: Implementation notes (Milestone 1, foundation and tokens)

| # | Topic | Decision | Status |
|---|-------|----------|--------|
| D43 | Font licenses | Geist and Geist Mono are licensed under the SIL Open Font License 1.1, which allows commercial use and embedding. Checked in the LICENSE files shipped in Vercel's `geist` npm package (1.10.0) and in `@fontsource-variable/geist` and `@fontsource-variable/geist-mono` (5.3.1). Storybook loads the fonts from the Fontsource packages. | Verified |
| D44 | Density implementation | Density modes swap control heights, paddings and gaps to other steps of the base-4 scale (for example a medium control is 32, 40 or 48px) instead of multiplying sizes by a factor, so every value stays on the grid. Exposed as `data-density` in code and as variable modes in Figma. Refines D24. | Approved by Ney (2026-12-17) |
| D45 | Package names | `@neybarao/baroni-tokens` and `@neybarao/baroni-components`. GitHub Packages requires the npm scope to match the GitHub owner. | Decided |
| D46 | Brand seed color | `#6855d7`, taken from the Baroni Icons site, is a placeholder seed for the brand palette until the final brand color is chosen. Ney confirmed on 2026-12-17 to keep it for now. | Placeholder |
| D47 | `baroni-icon` implementation | Line and duotone use the variable Baroni Stroke font, so `weight` (100 to 900) works on both; duotone stacks Baroni Duotone Base (fill at 26%) under the stroke instead of the COLR font, so the fill color is a plain CSS property. Filled uses Baroni Filled. The glyph is drawn from its private-use codepoint (U+E000 + catalog index, the same in all three fonts), not the ligature: WebKit does not form ligatures across the hyphen in names like `arrow-right`; unknown names render nothing. Fonts are registered on the document from the pinned v38 jsDelivr URL on first use (`@font-face` does not work inside Shadow DOM); `registerIconFonts(baseUrl)` allows self-hosting. Sizes xs 16, sm 20, md 24, lg 32, xl 40 plus `inherit` (1em). Decorative by default; `label` makes it an image. Mirroring in RTL is opt-in with `flip-rtl`, because the catalog does not mark which icons are directional. | Decided |
| D48 | Icons in Figma | Figma cannot render the icon font, so the Icon page uses SVG copies of the same icons as `Glyph/line/*`, `Glyph/duotone/*` and `Glyph/filled/*` components, swapped into the `Icon` component (Size xs to xl). Starts with the 24 icons buttons and form fields need; more are added on demand. | Decided |
| D49 | `baroni-button` design | Variants: primary (brand fill), secondary (surface fill and border), tertiary (brand-subtle fill, brand text), ghost (no fill until hover) and link (always underlined). States: hover, pressed, focus (focus ring on keyboard focus only), disabled (leaves the tab order) and loading (spinner, keeps focus, ignores clicks, announces a translatable "Loading"). `type` defaults to `submit` like a native button; the element is form-associated, so submit, reset and `<fieldset disabled>` work. New semantic colors for it: `color.background.hover`, `color.background.active`, `color.background.none`, `color.brand.subtle-active` and `color.text.brand-strong` (tertiary text on hover and pressed, because brand text on the pressed fill was 3.9:1). Icon-only buttons need `label`. Directional icons are passed through the slots with `flip-rtl`. Danger (destructive) buttons are not part of Milestone 1. | Decided |
| D50 | Button in Figma | One `Button` component set with Variant (5) × State (6) × Size (3) = 90 variants, every fill, stroke, text, padding, height, radius and gap bound to the button variables, so theme and density modes apply. Properties: Label, Icon start and Icon end (on/off plus glyph swap). Icon-only buttons are not in Figma yet. | Decided |

## 2026-12-17: Consistency guidelines

| # | Topic | Decision | Status |
|---|-------|----------|--------|
| D51 | Consistency guidelines | Rules live in three layers: `AGENTS.md` (short mandatory rules for any agent; `CLAUDE.md` points to it), `docs/guidelines/` (how-to guides with do/don't examples for tokens, components, accessibility, Figma and writing) and automated tests that fail the build when a rule is broken: no hardcoded colors, px, rem or time values and no primitive or unknown tokens in component CSS, logical properties only, no `!important`, the component folder and `component.json` convention, JSDoc and spec in sync, every component text color covered by a contrast pair, controls at least 24px high. One escape hatch, `/* baroni-allow: <reason> */`, for values no token can express. | Approved by Ney (2026-12-17) |
| D52 | Loop motion tokens | `motion.loop.default` (750ms) and `motion.loop.reduced` (1500ms) for essential progress loops such as the button spinner. Unlike `motion.duration.*` they are not set to 0ms with reduced motion: components switch to `reduced`, so progress stays visible but calmer. Button uses them through `button.spinner.{width,duration,duration-reduced}`. | Decided |
| D53 | Form field pattern | Every text-like field (`baroni-text-field`, then textarea and select) renders its own visible `<label>`, the control box, help text and error text in one element, so the label, `aria-describedby` and `aria-invalid` are always wired. `error-text` makes the field invalid (custom validity) and shows the message with the `error` icon. Native constraint validation (`required`, `pattern`, `type=email`...) is exposed to the form through ElementInternals. The focus ring goes around the whole field box on any focus, because text inputs always show where you type. Required fields show a `*` and announce a translatable `required-label`. Shared tokens live in `input.*`. | Decided |
| D54 | Selection controls (`baroni-checkbox`, then radio and switch) | A native input inside the shadow root, drawn with `appearance: none`, so roles, states and keyboard behavior are native. The check and dash are inline SVG, not the icon font, so they show at once and stay crisp at 16px. Box sizes sm/md/lg = 16/20/24px; the clickable row (box and label) is at least 24px high. Checked boxes use the brand fill plus a `color.border.brand` edge, because the brand fill alone is 2.5:1 on dark surfaces. `indeterminate` is a separate mixed state, cleared on click. Help and error text follow D53. Shared tokens live in `choice.*`. `baroni-switch` is a native checkbox with `role="switch"`, for settings that apply at once; its track is twice the box size (32/40/48px), and the off thumb uses the surface color so it keeps 3:1 against the track in both themes. | Decided |
| D55 | Radio buttons | Native radios cannot form a group across shadow roots, so radios come as `<baroni-radio-group>` (molecule: label, value, name, validation, form value) holding `<baroni-radio>` options (atom: a native radio drawn like the checkbox, with a dot). The group sets `aria-posinset`/`aria-setsize`, keeps one tab stop (the selected or first enabled option) and moves the selection with the arrow keys, wrapping and mirroring left/right in RTL. `orientation` is vertical (default) or horizontal. Shared tokens: `choice.*`. | Decided |
| D56 | `baroni-select` | Wraps the native `<select>` (platform option list, keyboard and mobile pickers) inside the D53 field pattern. Native options cannot be slotted into a select, so light-DOM `<option>`/`<optgroup>` children are copied into the shadow root and kept in sync with a MutationObserver. `placeholder` is an empty, hidden, disabled first option, so `required` blocks submission until something is chosen. A custom listbox (search, multi-select) is a later component. | Decided |

## 2026-12-17: Documentation website

| # | Topic | Decision | Status |
|---|-------|----------|--------|
| D57 | Documentation website | A public docs site in `site/`, with a layout inspired by documentation sites such as Vercel's Geist docs (left navigation, page intro, live examples with code, "On this page"), but with Baroni's own branding and text. Static HTML generated by a small Node script, with one Vite-bundled client that loads the real components and tokens, so every example is live and follows the theme and density switches. API, token, color, type and icon tables are generated from `component.json`, the token manifest and `icon-names.ts`, so the site cannot drift from the code. Also publishes `llms.txt` and the specs as JSON for agents. Hosted free on GitHub Pages through GitHub Actions (`.github/workflows/docs.yml`). Ney chose to make the repository public so Pages stays free (2026-12-17). No new dependencies. Extends D14. | Approved by Ney (2026-12-17) |

## 2026-12-18: Milestone 2 (feedback, overlays, navigation)

| # | Topic | Decision | Status |
|---|-------|----------|--------|
| D58 | Milestone 2 scope and approach | Ney chose to start Milestone 2 (2026-12-18). Scope and order: badge, alert, tooltip, popover, dropdown menu, modal, toast, tabs, breadcrumb. No standalone link component: the button's `link` variant covers it. Overlays use the platform, with no new dependency: the Popover API (top layer, light dismiss, Esc) and CSS anchor positioning for popover, tooltip and menu, and the native `<dialog>` with `showModal()` for the modal (focus containment, inert background, Esc). Anchor positioning is Baseline since Firefox 147 (January 2026), which fits D35. Status colors come from the existing `color.feedback.*` tokens; each component adds only component tokens. | Decided |
| D59 | `baroni-badge` | A static, non-interactive label. `variant`: neutral (default), brand, info, success, warning, danger. `appearance`: subtle (default, tinted background) or solid (strong fill). Sizes sm and md, 20 and 24px high (line-height plus `space.3xs` padding); badges are not controls, so they do not follow density. Optional decorative `icon`. Text is cut with an ellipsis on one line. The text always carries the meaning, so status never depends on color alone. Every pair reuses colors already in `contrast-pairs.json`. Tokens: `badge.*`. | Decided |
| D60 | `baroni-alert` | A molecule (icon, text, optional button) for important messages inside the page. `variant`: info (default), neutral, success, warning, danger, each with a default icon (info, check-circle, warning, error). Tone background, 1px tone border, and the tone's text color for heading and message (pairs already checked). Optional `heading`, `actions` slot, and `dismissible` close button (ghost icon-only `baroni-button`, translatable `close-label`), which fires the cancelable `baroni-close` and then sets `hidden`. Not a live region by default, because alerts present at load are read in order; `live="polite"` (role=status) or `live="assertive"` (role=alert) for alerts added later. New contrast pairs: `color.text.primary` on each `color.feedback.*.subtle`, so neutral content such as the close button stays readable. Tokens: `alert.*`. | Decided |
| D61 | `baroni-tooltip` | Wraps one focusable trigger. Opens on keyboard focus at once and on hover after `tooltip.show-delay` (500ms; 0 with reduced motion), stays open while the pointer is over the bubble (`tooltip.hide-delay` grace), closes on Escape without moving focus (WCAG 1.4.13). The bubble is a `popover="manual"` with `role="tooltip"` in the top layer, placed with CSS anchor positioning (`anchor-name` on a wrapper around the slot, in the same shadow tree), `placement` top (default), bottom, start or end, flipping with `position-try-fallbacks`. The text lives in the light DOM (`content` is copied into a `<span slot="content">`) because `aria-describedby` cannot point into a shadow root; the trigger's focusable element, also inside `baroni-button`'s shadow root, gets `ariaDescribedByElements` (element reflection, Baseline 2025, which may reference shadow-including ancestor trees). Inverse colors. Figma holds the bubble only. Tokens: `tooltip.*`. | Decided |
