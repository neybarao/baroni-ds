# Accessibility guidelines

Target: **WCAG 2.x level AA** for the whole system (D37). Internationalization and RTL: D42.

## Contrast

- Text: at least 4.5:1 against its background. Large text is not used as an excuse; keep 4.5:1.
- Borders, focus rings and icons that identify a control or its state: at least 3:1 (1.4.11).
- Every pair goes into `packages/tokens/contrast-pairs.json`; `contrast.test.js` checks it in light and dark.
- A test fails if a component text color (`<component>.<variant>.text.<state>`) has no pair with its matching background. Disabled colors are exempt (WCAG excludes inactive controls).
- Never identify something by color alone (the link variant is always underlined; errors get text and an icon, not only red).

## Keyboard and focus

- Everything that works with a mouse works with the keyboard, in a logical order.
- Use native elements inside the shadow root and `delegatesFocus: true` instead of `tabindex` tricks.
- The focus ring comes from `BaroniElement` (`:focus-visible`, `focus-ring.*` tokens). Never remove it; never show it on mouse click.
- Disabled controls leave the tab order. Loading controls keep focus but ignore activation.

## Names, roles and states

- Every control has an accessible name: its visible text, or `label` when there is none (icon-only button). Warn in the console when it is missing.
- Use native semantics first; add ARIA only when no native element exists.
- Reflect states with native attributes or ARIA: `disabled`, `aria-disabled`, `aria-busy`, `aria-invalid`, `aria-describedby` for help and error text.
- Icons are decorative (`aria-hidden`) unless they carry meaning alone; then they get `label`.

## Forms

- Every field has a visible label connected to it. Placeholder is never the label.
- Help and error text are connected with `aria-describedby`; errors are announced and described in words.
- Required fields are marked visually and with `required`/`aria-required`.

## Size and touch

- Interactive targets are at least 24×24 CSS px (2.5.8). No `control.height.*` goes below 24px in any density (checked by a test).

## Motion

- Transitions use `motion.duration.*`, which become 0ms with `prefers-reduced-motion: reduce`.
- Entrances, exits and lists in sequence use the ready-made animations (`packages/components/src/motion/`): they already handle reduced motion, RTL and printing.
- Essential progress indicators keep moving, slower, with `motion.loop.reduced`.
- Nothing flashes more than 3 times per second.

## RTL and language

- CSS logical properties only (checked by a test).
- Directional icons mirror with `flip-rtl`.
- User-facing strings are attributes with an English default, so apps can translate them.

## How to verify

1. `npm test` (contrast and coverage).
2. `npm run test:e2e` (keyboard, names, states in a real browser).
3. Manual pass in Storybook: keyboard only, 200% zoom, dark theme, `dir="rtl"`, reduced motion.
