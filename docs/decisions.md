# Decision log

Each entry records a decision, its date and its status. Items marked **to verify** must be confirmed at official sources before they are relied on.

## 2026-12-14

| # | Topic | Decision | Status |
|---|-------|----------|--------|
| D1 | Platform scope | Web only: desktop, mobile web and PWA. No native apps, ever. | Decided |
| D2 | Starting point | Built from scratch. | Decided |
| D3 | Component technology | Web Components, for framework-agnostic use. | Decided |
| D4 | Styling | Pure CSS custom properties. Colors defined in OKLCH. | Decided |
| D5 | Token architecture | Layered: primitive tokens, then semantic tokens. Light and dark modes. | Decided |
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
