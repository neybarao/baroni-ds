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
| D10 | Typeface | Geist preferred, with Inter as the alternative. A custom typeface may replace it later. | Decided, license **to verify** |
| D11 | Monospace typeface | A free monospace font (Geist Mono is a candidate). | Open |
| D12 | Font licensing | Fonts must be cleared for commercial use. Believed to be SIL Open Font License; **to verify** at the official sources. | To verify |
| D13 | Accessibility | Target WCAG level A to start. | Decided |
| D14 | Documentation | Lives in this GitHub repository for now; a documentation website comes later. | Decided |
| D15 | Distribution | Private, versioned and licensed (the system will be monetized). Registry and license type are open. | Decided, details open |
| D16 | Figma integration | The Figma file must be linked to the codebase. Figma Code Connect is the likely approach; it depends on the Figma plan tier (believed to require Organization or Enterprise, **to verify**). | Decided, approach **to verify** |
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
| D25 | Brand theming | Proposed: primitives are also editable for brand theming, so a theme can edit both the primitive and semantic tiers. | Proposed, **not confirmed** |
