# Tokens

Source: `packages/tokens/src/`, in the W3C Design Tokens Community Group (DTCG) format (`$value`, `$type`, `$description`). Built with Style Dictionary to CSS custom properties (rem) and a JSON manifest.

## Tiers

| Tier | Examples | Used by |
|---|---|---|
| Primitive | `color.brand.600`, `dimension.16`, `font.size.14`, `duration.150` | Semantic tokens only |
| Semantic | `color.text.primary`, `space.md`, `radius.lg`, `elevation.sm`, `control.height.md` | Components, apps |
| Component | `button.height.md`, `input.color.border`, `focus-ring.color` | One component |

CSS names follow the token path: `space.md` → `--baroni-space-md`.

## Families

| Family | Tokens | Notes |
|---|---|---|
| Color | `color.background.*`, `color.text.*`, `color.border.*`, `color.brand.*`, `color.feedback.{danger,success,warning,info}.*` | Light and dark modes. OKLCH, inside sRGB. |
| Palettes | `color.{brand,neutral,danger,success,warning,info}.{50..950}` | Generated from seed colors in `baroni.config.json`. |
| Spacing | `space.{none,3xs,2xs,xs,sm,md,lg,xl,2xl,3xl}` | 0, 2, 4, 8, 12, 16, 24, 32, 48, 64 px |
| Radius | `radius.{none,xs,sm,md,lg,xl,2xl,full}` | 0, 2, 4, 8, 12, 16, 24 px, pill |
| Border width | `border-width.{sm,md}` | 1px (kept in px), 2px |
| Typography | `font.family.{sans,mono}`, `text.{xs..6xl}.{size,line-height}`, `text.weight.*`, `heading.{h1..h6}.*` | Geist, Geist Mono. Sizes 12 to 60px; line-heights multiples of 4. |
| Control (density) | `control.height.{xs,sm,md,lg}`, `control.padding-inline.*`, `control.gap` | Compact, default, comfortable modes. |
| Elevation | `elevation.{none,xs,sm,md,lg,xl}` | Stronger in dark mode. |
| Motion | `motion.duration.{instant,xs..2xl}`, `motion.easing.{standard,enter,exit,linear}` | Durations become 0ms with `prefers-reduced-motion`. |
| Breakpoints | `breakpoint.{sm,md,lg,xl,2xl}` | 640, 768, 1024, 1280, 1536 px, mobile-first. |
| Z-index | `z-index.{base,dropdown,sticky,overlay,modal,toast,tooltip}` | 0, 1000 to 1500. |

## Modes

- **Theme:** `color.*.light.json` / `color.*.dark.json` and `elevation.*`. Selected with `data-theme` or the OS setting.
- **Density:** `density.{compact,default,comfortable}.json`. Selected with `data-density`. Density swaps control heights, paddings and gaps to other steps of the base-4 scale instead of multiplying them by a factor, so every size stays on the grid. Figma gets the same three modes as variable modes.
- Component tokens are re-declared on every element with `data-theme` or `data-density`, so a nested section updates its components too.

## Brand theming

1. Change the seed colors in `packages/tokens/baroni.config.json` (any CSS color: hex, `oklch()`...). `"pin": true` puts the exact seed on its closest step.
2. Run `npm run palette`, then `npm test`. The contrast tests show whether the new brand still meets WCAG AA.

Consumers can also override any primitive at runtime, for example `:root { --baroni-color-brand-600: oklch(0.55 0.2 150); }`.

## Accessibility checks

`packages/tokens/contrast-pairs.json` lists every foreground/background pair that must meet WCAG AA: 4.5:1 for text (1.4.3) and 3:1 for borders and focus indicators that identify controls (1.4.11). `test/contrast.test.js` checks all of them in both themes. Disabled text is exempt by WCAG and is not listed.

## Figma

Not synced yet. The manifest keeps every DTCG source value in px, ready for the Figma Variables sync planned in D26.
