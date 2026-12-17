# Component guidelines

Decisions: D3, D7, D8, D19, D27, D36, D42, D47 to D50. The reference implementation is [`baroni-button`](../../packages/components/src/atoms/baroni-button/). When in doubt, copy how it does things.

## Folder and files

```
packages/components/src/<atoms|molecules|organisms>/baroni-<name>/
  <name>.ts          the element: class Baroni<Name> extends BaroniElement
  index.ts           public exports of the folder
  component.json     machine-readable spec (the API for agents)
stories/components/<Name>.stories.js   Storybook: Overview (every variant and state) + Playwright-friendly data attributes
tests/e2e/<name>.spec.js               Playwright: behavior in a real browser
```

Also, in the same commit:

- export it from `packages/components/src/index.ts`;
- add `"./<name>"` to `exports` in `packages/components/package.json`;
- add a row to `src/<level>/README.md`;
- add component tokens in `packages/tokens/src/component/<name>.json`;
- build the Figma page (see [figma.md](figma.md));
- add a changeset.

## Naming

| Thing | Convention | Example |
| --- | --- | --- |
| Tag | `baroni-<name>`, kebab-case, singular | `baroni-text-field` |
| Class | `Baroni<Name>` | `BaroniTextField` |
| Attributes | kebab-case, mapped to camelCase properties | `icon-start` → `iconStart` |
| Boolean attributes | present = true, never `="false"` | `disabled`, `full-width` |
| Variants | `variant` attribute with named values | `variant="secondary"` |
| Sizes | `size` with t-shirt values | `size="sm"` |
| Events | native names when the meaning is native (`click`, `input`, `change`); otherwise `baroni-<verb>`, bubbling and composed | `baroni-close` |
| CSS parts | short nouns | `control`, `label`, `spinner` |
| Public CSS custom properties | `--baroni-<name>-<property>`, documented with `@cssprop` | `--baroni-icon-color` |
| Private CSS custom properties | `--_<name>` inside the shadow root | `--_height` |

## API rules

- **Shadow DOM**, extending `BaroniElement`, registered with `defineElement()`.
- **Customization order:** tokens first, then slots, then CSS parts. Do not add an attribute for something a token or a slot already allows.
- **Form fields are form-associated** (`static formAssociated = true`, `attachInternals()`), so `<form>`, `reset`, validation and `<fieldset disabled>` work.
- **Native elements inside.** Wrap a real `<button>`, `<input>`, `<a>`..., with `delegatesFocus: true`, instead of rebuilding keyboard and focus behavior.
- **Defaults** are set in the constructor and match `component.json`.
- **Translatable strings** (for example `loading-label`) are attributes with an English default. No other hardcoded user-facing text.
- The JSDoc (`@summary`, `@attr`, `@slot`, `@csspart`, `@cssprop`) and `component.json` describe the same API. A test compares them.

## `component.json`

Required keys: `name`, `class`, `level`, `status` (`experimental`, `beta`, `stable` or `deprecated`), `summary`, `import`, `attributes`, `tokens`, `accessibility`, `figma`. Optional: `slots`, `parts`, `events`, `cssProperties`, `examples`. Each attribute has `type`, and `enum`, `default` and `description` where they apply. Write it for an agent that will use the component without reading the code.

## CSS rules

- Only `var(--baroni-…)` semantic or component tokens. No primitives, no hex/rgb/oklch, no px/rem/ms values. `0`, `%`, `em`, unitless numbers and keywords are fine.
- **Logical properties** only: `margin-inline-start`, `padding-block`, `inset-inline-end`, `inline-size`, `block-size`, `text-align: start`. Never `left`, `right`, `top`, `bottom`, `width`, `height`, `margin-left`...
- Map variant and size to private variables on `:host([variant=…])`, and write the rules once (see the button).
- States: `:hover`, `:active`, `:focus-visible` (ring comes from `BaroniElement`), `[disabled]`, plus `loading`/`invalid` where they apply. Every state uses tokens.
- Motion: transitions use `motion.duration.*` and `motion.easing.*`, which become 0ms with reduced motion. Essential loops (spinners) use `motion.loop.*`.
- Directional icons mirror in RTL with `flip-rtl`.
- No `!important`.
- Visually hidden text uses the shared `.sr-only` class from `BaroniElement`.

```css
/* Do */
padding-inline: var(--_padding);
border-radius: var(--baroni-button-radius);
transition-duration: var(--baroni-motion-duration-sm);

/* Don't */
padding-left: 16px;
border-radius: 8px;
background: #6855d7;
transition-duration: 150ms;
```

## Tests

- **Unit (Vitest):** conventions are checked for every component automatically; add component-specific unit tests next to the code if useful.
- **Browser (Playwright, `tests/e2e/<name>.spec.js`):** each variant uses its tokens, keyboard works, disabled/loading behave, form integration works, accessible name is right, dark theme and density switch it.
- **Storybook:** an `Overview` story with every variant, size and state, and a `Playground` story with controls.

## Definition of done

A component is done when: code, `component.json`, tokens, story, Playwright test, Figma page, docs row and changeset exist; `npm test`, `npm run typecheck` and `npm run test:e2e` pass; and the decision log has an entry for any new design decision.
