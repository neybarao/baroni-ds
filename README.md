<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/baroni-logo-white.svg">
  <img src="assets/brand/baroni-logo.svg" alt="Baroni" width="64" height="64">
</picture>

# Baroni Design System (baroni-ds)

A complete, scalable and customizable design system for the **web only**: desktop, mobile web and PWA. Native apps are out of scope, permanently.

> **Status: Milestones 1 to 7 complete** (see [docs/plan.md](docs/plan.md)). Components are beta until the first release. Docs: https://www.neybarao.com/baroni-ds/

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

## Install

The packages are private, on GitHub Packages. Add an `.npmrc` next to your project's `package.json`, with a GitHub token that can read packages (`read:packages`):

```ini
@neybarao:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

```sh
npm install @neybarao/baroni-components
```

```js
import '@neybarao/baroni-tokens/tokens.css';
import '@neybarao/baroni-components/button';
```

Each component's machine-readable spec ships in the package (`dist/<level>/baroni-<name>/component.json`, and all of them in `@neybarao/baroni-components/components.json`).

## Packages

| Package | Contents |
|---|---|
| `@neybarao/baroni-tokens` | DTCG token source, `tokens.css`, machine-readable manifest |
| `@neybarao/baroni-components` | Web Components (Lit) |

## Documentation

- **Website:** https://www.neybarao.com/baroni-ds/ (landing page and docs; source in [`site/`](site/README.md))
- [Decision log](docs/decisions.md)
- [Tokens](docs/tokens.md)
- [Agent instructions](AGENTS.md)
- [Guidelines: tokens, components, accessibility, Figma, writing](docs/guidelines/README.md)
- [Plan and open questions](docs/plan.md)
- [Project context, links and constraints](docs/project-context.md)

## License

Private and proprietary. Distributed as a private, versioned package on GitHub Packages. Commercial license model to be defined.
