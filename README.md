# Baroni Design System (baroni-ds)

A complete, scalable and customizable design system for the **web only**: desktop, mobile web and PWA. Native apps are out of scope, permanently.

> **Status: planning.** No code yet. Development starts only after the plan is approved.

## Principles

- **Framework-agnostic:** built with Web Components (Lit, Shadow DOM, form-associated form fields).
- **Token-driven:** DTCG JSON tokens in this repository are the source of truth, synced to Figma Variables and built to pure CSS custom properties. Colors in OKLCH, primitive, semantic and component tiers, light and dark modes, density modes, base-4 sizing.
- **Customizable:** brand theming from a single color, plus configurable typography, spacing, radius, elevation, breakpoints, motion and z-index.
- **Accessible and global:** WCAG AA, RTL-ready with CSS logical properties, translatable strings.
- **Modern web:** last 2 versions of modern browsers.
- **Atomic Design:** atoms, molecules, organisms, templates, pages.
- **Agent-first:** machine-readable specs and docs so AI agents can use the system reliably.
- **English only:** all code, tokens and documentation are written in English.

## Documentation

- [Decision log](docs/decisions.md)
- [Plan and open questions](docs/plan.md)
- [Project context, links and constraints](docs/project-context.md)

## License

Private and proprietary. Distributed as a private, versioned package on GitHub Packages. Commercial license model to be defined.
