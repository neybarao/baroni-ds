# Baroni Design System (baroni-ds)

A complete, scalable and customizable design system for the **web only**: desktop, mobile web and PWA. Native apps are out of scope, permanently.

> **Status: Milestone 1 in progress.** Foundation and tokens are in place; buttons and form elements come next.

## Principles

- **Framework-agnostic:** built with Web Components (Lit, Shadow DOM, form-associated form fields).
- **Token-driven:** DTCG JSON tokens in this repository are the source of truth, synced to Figma Variables and built to pure CSS custom properties. Colors in OKLCH, primitive, semantic and component tiers, light and dark modes, density modes, base-4 sizing.
- **Customizable:** brand theming from a single color, plus configurable typography, spacing, radius, elevation, breakpoints, motion and z-index.
- **Accessible and global:** WCAG AA, RTL-ready with CSS logical properties, translatable strings.
- **Modern web:** last 2 versions of modern browsers.
- **Atomic Design:** atoms, molecules, organisms, templates, pages.
- **Agent-first:** machine-readable specs and docs so AI agents can use the system reliably.
- **English only:** all code, tokens and documentation are written in English.

## Getting started

```sh
npm install
npm run storybook     # foundations pages on http://localhost:6006
npm test              # token build + unit tests (grid, tiers, WCAG AA contrast)
```

See [AGENTS.md](AGENTS.md) for conventions and every command.

## Packages

| Package | Contents |
|---|---|
| `@neybarao/baroni-tokens` | DTCG token source, `tokens.css`, machine-readable manifest |
| `@neybarao/baroni-components` | Web Components (Lit) |

## Documentation

- **Website:** https://neybarao.github.io/baroni-ds/ (source in [`site/`](site/README.md))
- [Decision log](docs/decisions.md)
- [Tokens](docs/tokens.md)
- [Agent instructions](AGENTS.md)
- [Guidelines: tokens, components, accessibility, Figma, writing](docs/guidelines/README.md)
- [Plan and open questions](docs/plan.md)
- [Project context, links and constraints](docs/project-context.md)

## License

Private and proprietary. Distributed as a private, versioned package on GitHub Packages. Commercial license model to be defined.
