# Project context

## Goal

A complete, scalable and customizable design system for the web (desktop, mobile web and PWA), built from scratch, agent-first and structured with Atomic Design.

## Links

- Repository: https://github.com/neybarao/baroni-ds
- Figma file (Professional plan): https://www.figma.com/design/kVUJuRmBMUv9cCo6FH87Eo/Baroni-DS (file key `kVUJuRmBMUv9cCo6FH87Eo`)
- Baroni Icons: https://www.neybarao.com/baroni-icons/ (MIT license, consumed as a web font from a pinned jsDelivr version, v38+)

## Constraints

- **Web only.** No native apps, ever.
- **Modern browsers only.** Last 2 versions; no OKLCH fallback.
- **English only** for code, tokens and documentation. Component strings are translatable, English by default.
- **Baroni Icons is read-only here.** It is a separate, parallel project: consume it, never modify it.
- **Commercial use.** Every third-party asset (fonts, libraries) must be cleared for commercial use, because the system will be sold under a private license.
- **Free tools only.** Tooling must be free and open-source; no paid services.
- **Accessibility.** WCAG AA for the whole system, with automated contrast checks.
- **Token discipline.** The repository's DTCG JSON files are the source of truth, synced to Figma Variables. Components consume only semantic and component tokens, never primitives. Sizes use t-shirt names on an 8pt grid (4 and 2 as smaller steps). Figma in px, code in rem.
- **RTL-ready.** CSS logical properties from day one.
- **Figma and code stay linked.** Every component exists in both. Each Figma component links to its docs and names its code tag; the system does not depend on Code Connect.
- **Git workflow.** Push directly to `main`; no pull requests.
