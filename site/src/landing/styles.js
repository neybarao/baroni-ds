// Ready-made themes that follow the look of a phone system. A style sits on top of a theme (color, grays, font,
// density): it sets tokens first and uses CSS parts only for what no token covers. Not made or endorsed by Apple
// or Google. Sizes are the native ones, so they can be off the base-4 grid of the system (D127).

const cssVar = (token) => `var(--baroni-${token.replaceAll('.', '-')})`;
const rem = (px) => `${px / 16}rem`;

// Fields with a label above one box. Android puts the label inside that box.
const FIELDS = ['text-field', 'select', 'number-field', 'combobox', 'date-picker', 'time-field'];
const fields = (rest, part) => FIELDS.map((name) => `baroni-${name}${rest}::part(${part})`).join(',\n');

/** The same rule for the slider parts of each browser engine. One selector list would drop the rule in all of them. */
const slider = (part, css) =>
  [{ track: '-webkit-slider-runnable-track', thumb: '-webkit-slider-thumb' }, { track: '-moz-range-track', thumb: '-moz-range-thumb' }]
    .map((engine) => `baroni-slider::part(control)::${engine[part]} {${css}}`)
    .join('\n');

// Liquid Glass. The filter blurs what is behind, then squeezes it between 20% and 80% brightness. That limit, plus
// the fill, is what keeps text readable over any background: contrastReport() measures the two extremes.
export const GLASS = { fill: ['color.white', 'color.neutral.900'], opacity: [0.76, 0.86], contrast: 0.6 };

const glassParts = `baroni-app-header::part(header),
baroni-dropdown-menu::part(menu),
baroni-context-menu::part(menu),
baroni-popover::part(panel),
baroni-combobox::part(listbox),
baroni-multi-select::part(listbox),
baroni-date-picker::part(popup),
baroni-date-range-picker::part(popup),
baroni-modal::part(dialog),
baroni-toast::part(base)`;

const iosTokens = `
  /* Glass: translucent fill, bright rim, thin dark edge. */
  --glass-fill: light-dark(${GLASS.fill.map((token, i) => `color-mix(in srgb, ${cssVar(token)} ${GLASS.opacity[i] * 100}%, transparent)`).join(', ')});
  --glass-filter: blur(${rem(14)}) saturate(1.8) contrast(${GLASS.contrast});
  --glass-rim:
    inset 0 0 0 0.5px light-dark(rgb(255 255 255 / 0.9), rgb(255 255 255 / 0.16)),
    inset 1px 1.5px 1px -0.5px light-dark(rgb(255 255 255), rgb(255 255 255 / 0.5)),
    inset -1px -1.5px 1px -0.5px light-dark(rgb(255 255 255), rgb(255 255 255 / 0.28)),
    0 0 0 0.5px light-dark(rgb(0 0 0 / 0.16), rgb(0 0 0 / 0.6));
  --glass-shadow: var(--glass-rim), 0 ${rem(8)} ${rem(28)} rgb(0 0 0 / 0.12);
  --control-fill: light-dark(rgb(118 118 128 / 0.12), rgb(118 118 128 / 0.24));

  --baroni-button-radius: var(--baroni-radius-full);
  --baroni-button-height-md: calc(var(--baroni-control-height-md) + ${rem(4)});
  --baroni-button-height-lg: calc(var(--baroni-control-height-lg) + ${rem(2)});
  --baroni-button-font-size-md: ${rem(17)};
  --baroni-button-font-size-lg: ${rem(17)};
  --baroni-button-line-height-md: ${rem(22)};
  --baroni-button-line-height-lg: ${rem(22)};
  --baroni-button-secondary-background-default: var(--glass-fill);
  --baroni-button-secondary-border-default: transparent;
  --baroni-button-secondary-border-hover: transparent;
  --baroni-button-secondary-border-active: transparent;
  --baroni-button-tertiary-background-default: var(--baroni-color-brand-subtle-hover);
  --baroni-button-tertiary-background-hover: var(--baroni-color-brand-subtle-active);
  --baroni-button-tertiary-text-default: var(--baroni-color-text-brand-strong);
  --baroni-button-tertiary-border-default: transparent;
  --baroni-button-tertiary-border-hover: transparent;
  --baroni-button-tertiary-border-active: transparent;
  --baroni-button-ghost-text-default: var(--baroni-color-text-brand);
  --baroni-button-ghost-text-hover: var(--baroni-color-text-brand-strong);
  --baroni-button-ghost-text-active: var(--baroni-color-text-brand-strong);

  --baroni-input-height-md: calc(var(--baroni-control-height-md) + ${rem(4)});
  --baroni-input-radius: ${rem(14)};
  --baroni-input-font-size-md: ${rem(17)};
  --baroni-input-line-height-md: ${rem(22)};
  --baroni-input-color-background: var(--control-fill);
  --baroni-input-color-border: transparent;
  --baroni-input-color-placeholder: var(--baroni-color-text-secondary);
  --baroni-input-label-font-weight: var(--baroni-text-weight-regular);
  --baroni-input-color-label: var(--baroni-color-text-secondary);

  --baroni-choice-radius: var(--baroni-radius-full);
  --baroni-choice-size-md: ${rem(22)};
  --baroni-choice-border-width: ${rem(1.5)};
  --baroni-choice-label-font-size-md: ${rem(17)};
  --baroni-choice-gap: var(--baroni-space-sm);

  --baroni-slider-height: ${rem(28)};
  --baroni-slider-track-height: ${rem(6)};
  --baroni-slider-track-default: light-dark(rgb(120 120 128 / 0.2), rgb(120 120 128 / 0.36));
  --baroni-progress-height-md: ${rem(6)};

  --baroni-segmented-radius: var(--baroni-radius-full);
  --baroni-segmented-segment-radius: var(--baroni-radius-full);
  --baroni-segmented-border-default: transparent;
  --baroni-segmented-border-selected: transparent;
  --baroni-segmented-background-default: var(--control-fill);
  --baroni-segmented-background-selected: light-dark(var(--baroni-color-white), var(--baroni-color-neutral-700));
  --baroni-segmented-text-default: var(--baroni-color-text-primary);
  --baroni-segmented-text-selected: var(--baroni-color-text-primary);

  --baroni-card-radius: ${rem(26)};
  --baroni-card-border-default: transparent;
  --baroni-card-heading-font-size: ${rem(17)};
  --baroni-card-heading-line-height: ${rem(22)};
  --baroni-card-font-size: ${rem(15)};
  --baroni-alert-radius: ${rem(26)};
  --baroni-alert-info-border-default: transparent;
  --baroni-alert-success-border-default: transparent;
  --baroni-alert-warning-border-default: transparent;
  --baroni-alert-danger-border-default: transparent;
  --baroni-table-radius: ${rem(26)};
  --baroni-table-border-default: var(--baroni-color-border-subtle);
  --baroni-table-background-header: transparent;
  --baroni-table-header-font-weight: var(--baroni-text-weight-regular);
  --baroni-table-cell-padding-inline: var(--baroni-space-md);
  --baroni-table-cell-padding-block-md: var(--baroni-space-sm);
  --baroni-table-font-size: ${rem(15)};
  --baroni-tag-radius: var(--baroni-radius-full);

  --baroni-app-header-link-radius: var(--baroni-radius-full);
  --baroni-app-header-link-height: calc(var(--baroni-control-height-md) + ${rem(4)});
  --baroni-app-header-link-padding-inline: var(--baroni-space-md);
  --baroni-app-header-link-indicator-width: 0px;
  --baroni-app-header-link-text-default: var(--baroni-color-text-primary);
  --baroni-app-header-link-background-current: var(--control-fill);
  --baroni-app-header-link-current-font-weight: var(--baroni-text-weight-semibold);
  --baroni-menu-radius: ${rem(26)};
  --baroni-menu-padding: ${rem(8)};
  --baroni-menu-item-radius: ${rem(18)};
  --baroni-menu-item-height: calc(var(--baroni-control-height-md) + ${rem(4)});
  --baroni-menu-item-font-size: ${rem(17)};
  --baroni-menu-item-background-hover: var(--control-fill);
  --baroni-popover-radius: ${rem(26)};
  --baroni-toast-radius: ${rem(26)};
  --baroni-modal-radius: ${rem(34)};`;

const iosParts = `
/* Glass goes on what floats: bars, menus, dialogs, toasts and glass buttons. Content stays solid. */
${glassParts} {
  border-color: transparent;
  background: var(--glass-fill);
  backdrop-filter: var(--glass-filter);
  box-shadow: var(--glass-shadow);
}
baroni-app-header::part(header) {
  min-block-size: ${rem(46)};
  margin: var(--baroni-space-xs);
  border-radius: var(--baroni-radius-full);
}
baroni-button[variant="secondary"]:not([disabled])::part(control) {
  backdrop-filter: var(--glass-filter);
  box-shadow: var(--glass-rim), 0 ${rem(2)} ${rem(10)} rgb(0 0 0 / 0.08);
}
/* The main button is tinted glass: the brand color with the same rim. */
baroni-button:not([variant]):not([disabled])::part(control),
baroni-button[variant="primary"]:not([disabled])::part(control) {
  border-color: transparent;
  box-shadow:
    inset 1px 1.5px 1px -0.5px rgb(255 255 255 / 0.45),
    inset -1px -1.5px 1px -0.5px rgb(255 255 255 / 0.2);
}
/* On glass, text buttons are black or white: a color could get lost over the content behind. */
baroni-app-header, baroni-modal, baroni-popover, baroni-toast {
  --baroni-button-ghost-text-default: var(--baroni-color-text-primary);
  --baroni-button-ghost-text-hover: var(--baroni-color-text-primary);
  --baroni-button-ghost-text-active: var(--baroni-color-text-primary);
}
/* Its button is part of the component, without the glass above. */
baroni-file-upload { --baroni-button-secondary-background-default: var(--control-fill); }
@media (prefers-reduced-motion: no-preference) {
  baroni-button::part(control) {
    transition-property: background-color, border-color, color, scale;
    transition-duration: var(--baroni-motion-duration-xl);
  }
  baroni-button:not([disabled]):not([variant="link"])::part(control):active { scale: 1.05; }
}

/* Switch: 63 x 28 with an oval thumb, green when on. */
baroni-switch {
  --baroni-choice-switch-track-width-md: ${rem(63)};
  --baroni-choice-size-md: ${rem(28)};
  --baroni-choice-min-height: ${rem(28)};
  --baroni-choice-color-switch-track: light-dark(var(--baroni-color-neutral-300), var(--baroni-color-neutral-700));
  --baroni-choice-color-switch-thumb: var(--baroni-color-white);
  --baroni-choice-color-background-checked: var(--baroni-color-success-500);
  --baroni-choice-color-background-checked-hover: var(--baroni-color-success-500);
  --baroni-choice-color-border-checked: transparent;
}
baroni-switch:not([size="sm"], [size="lg"])::part(thumb) {
  inline-size: ${rem(37)};
  box-shadow: 0 ${rem(1)} ${rem(4)} rgb(0 0 0 / 0.16);
}
baroni-switch[checked]:not([size="sm"], [size="lg"])::part(thumb) { inset-inline-start: ${rem(24)}; }

/* Slider: an oval white thumb. */
${slider('thumb', `
  inline-size: ${rem(38)};
  block-size: ${rem(24)};
  margin-block-start: ${rem(-9)};
  border: 0;
  background: var(--baroni-color-white);
  box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.08), 0 ${rem(1)} ${rem(6)} rgb(0 0 0 / 0.24);
`)}

baroni-segment[checked] {
  font-weight: var(--baroni-text-weight-semibold);
  box-shadow: 0 ${rem(1)} ${rem(6)} rgb(0 0 0 / 0.12);
}
/* Tabs look like a segmented control. */
baroni-tabs:not([orientation="vertical"])::part(tablist) {
  inline-size: fit-content;
  max-inline-size: 100%;
  padding: ${rem(2)};
  border: 0;
  border-radius: var(--baroni-radius-full);
  background: var(--control-fill);
}
baroni-tab { --baroni-tabs-tab-height: ${rem(36)}; --baroni-tabs-tab-padding-inline: var(--baroni-space-md); border-radius: var(--baroni-radius-full); }
baroni-tab[selected] {
  background: light-dark(var(--baroni-color-white), var(--baroni-color-neutral-700));
  box-shadow: 0 ${rem(1)} ${rem(6)} rgb(0 0 0 / 0.12);
}
baroni-tab::part(indicator) { display: none; }

/* What iOS does with "Reduce Transparency" and "Increase Contrast". */
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  ${glassParts.replaceAll('\n', '\n  ')},
  baroni-button[variant="secondary"]::part(control) {
    background: var(--baroni-color-background-surface-raised);
    backdrop-filter: none;
  }
}
@media (prefers-contrast: more) {
  ${fields('', 'field').replaceAll('\n', '\n  ')},
  baroni-textarea::part(field) { border-color: var(--baroni-color-border-strong); }
  baroni-switch { --baroni-choice-color-switch-track: var(--baroni-color-border-strong); }
  baroni-segment[checked], baroni-tab[selected] { outline: ${rem(2)} solid var(--baroni-color-border-strong); }
}`;

const wave = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 10'%3E%3Cpath d='M-20 5Q-10-1 0 5T20 5T40 5T60 5' fill='none' stroke='%23000' stroke-width='4'/%3E%3C/svg%3E")`;

const androidTokens = `
  --spring: cubic-bezier(0.42, 1.67, 0.21, 0.9);

  --baroni-button-radius: var(--baroni-radius-full);
  --baroni-button-secondary-background-default: transparent;
  --baroni-button-secondary-text-default: var(--baroni-color-text-secondary);
  --baroni-button-tertiary-background-default: var(--baroni-color-brand-subtle-hover);
  --baroni-button-tertiary-background-hover: var(--baroni-color-brand-subtle-active);
  --baroni-button-tertiary-background-active: var(--baroni-color-brand-subtle-active);
  --baroni-button-tertiary-text-default: var(--baroni-color-text-brand-strong);
  --baroni-button-tertiary-border-default: transparent;
  --baroni-button-tertiary-border-hover: transparent;
  --baroni-button-tertiary-border-active: transparent;
  --baroni-button-ghost-text-default: var(--baroni-color-text-brand);
  --baroni-button-ghost-text-hover: var(--baroni-color-text-brand-strong);
  --baroni-button-ghost-text-active: var(--baroni-color-text-brand-strong);
  --baroni-button-ghost-background-hover: var(--baroni-color-brand-subtle);
  --baroni-button-ghost-background-active: var(--baroni-color-brand-subtle-hover);

  --baroni-input-height-md: calc(var(--baroni-control-height-lg) + ${rem(8)});
  --baroni-input-height-lg: calc(var(--baroni-control-height-lg) + ${rem(8)});
  --baroni-input-radius: ${rem(4)} ${rem(4)} 0 0;
  --baroni-input-font-size-md: ${rem(16)};
  --baroni-input-line-height-md: ${rem(24)};
  --baroni-input-icon-size-md: ${rem(24)};
  --baroni-input-color-background: var(--baroni-color-background-surface-sunken);
  --baroni-input-color-label: var(--baroni-color-text-secondary);
  --baroni-input-color-placeholder: var(--baroni-color-text-secondary);

  --baroni-choice-radius: ${rem(2)};
  --baroni-choice-size-md: ${rem(18)};
  --baroni-choice-color-background: transparent;
  --baroni-choice-gap: var(--baroni-space-md);

  --baroni-slider-height: ${rem(44)};
  --baroni-slider-track-height: ${rem(16)};

  --baroni-segmented-track-padding: 0px;
  --baroni-segmented-border-width: 0px;
  --baroni-segmented-gap: ${rem(2)};
  --baroni-segmented-radius: var(--baroni-radius-full);
  --baroni-segmented-segment-radius: ${rem(8)};
  --baroni-segmented-background-default: transparent;
  --baroni-segmented-background-selected: var(--baroni-color-brand-default);
  --baroni-segmented-text-selected: var(--baroni-color-text-on-brand);

  --baroni-tabs-tab-height: var(--baroni-control-height-lg);
  --baroni-tabs-tab-padding-inline: var(--baroni-space-md);
  --baroni-tabs-tab-indicator-width: ${rem(3)};
  --baroni-tabs-tab-text-selected: var(--baroni-color-text-brand);

  --baroni-card-radius: ${rem(12)};
  --baroni-card-heading-font-weight: var(--baroni-text-weight-medium);
  --baroni-alert-radius: ${rem(16)};
  --baroni-alert-info-border-default: transparent;
  --baroni-alert-success-border-default: transparent;
  --baroni-alert-warning-border-default: transparent;
  --baroni-alert-danger-border-default: transparent;
  --baroni-table-radius: ${rem(16)};
  --baroni-table-header-font-weight: var(--baroni-text-weight-medium);
  --baroni-table-cell-padding-inline: var(--baroni-space-md);
  --baroni-table-cell-padding-block-md: var(--baroni-space-sm);
  --baroni-tag-radius: ${rem(8)};

  --baroni-app-header-row-height: var(--baroni-control-height-lg);
  --baroni-app-header-border-default: transparent;
  --baroni-app-header-link-radius: var(--baroni-radius-full);
  --baroni-app-header-link-height: var(--baroni-control-height-sm);
  --baroni-app-header-link-padding-inline: var(--baroni-space-md);
  --baroni-app-header-link-indicator-width: 0px;
  --baroni-app-header-link-background-current: var(--baroni-color-brand-subtle-hover);
  --baroni-app-header-link-text-current: var(--baroni-color-text-brand-strong);
  --baroni-menu-radius: ${rem(16)};
  --baroni-menu-border-default: transparent;
  --baroni-menu-item-height: calc(var(--baroni-control-height-md) + ${rem(4)});
  --baroni-menu-item-radius: ${rem(12)};
  --baroni-popover-radius: ${rem(16)};
  --baroni-popover-border-default: transparent;
  --baroni-toast-radius: ${rem(4)};
  --baroni-toast-border-default: transparent;
  --baroni-modal-radius: ${rem(28)};
  --baroni-modal-border-default: transparent;
  --baroni-modal-heading-font-size: ${rem(24)};
  --baroni-modal-heading-line-height: ${rem(32)};
  --baroni-modal-heading-font-weight: var(--baroni-text-weight-regular);`;

const LABELED = ':not([size="sm"])';
const androidParts = `
/* Buttons change shape while pressed. */
baroni-button::part(control) {
  transition-property: background-color, border-color, color, border-radius;
  transition-duration: var(--baroni-motion-duration-xl);
  transition-timing-function: var(--spring);
}
baroni-button:not([disabled]):not([variant="link"])::part(control):active { border-radius: ${rem(8)}; }

/* Filled text fields: the label sits inside the box, over a line. */
${fields(LABELED, 'label')} {
  position: relative;
  z-index: 1;
  margin-block: ${rem(8)} calc(${rem(-24)} - var(--baroni-input-field-gap));
  padding-inline: var(--baroni-input-padding-inline-md);
  font-size: ${rem(12)};
  line-height: ${rem(16)};
  pointer-events: none;
}
baroni-text-field[icon-start]${LABELED}::part(label) {
  padding-inline-start: calc(var(--baroni-input-padding-inline-md) + ${rem(24)} + var(--baroni-input-gap));
}
baroni-number-field:not([hide-steppers])${LABELED}::part(label) { padding-inline-start: ${rem(38)}; }
${fields(LABELED, 'control')} { padding-block-start: ${rem(16)}; }
${fields('', 'field')},
baroni-textarea::part(field) {
  border-block-start-color: transparent;
  border-inline-color: transparent;
}

/* Switch: 52 x 32. The thumb is small when off and grows when on. */
baroni-switch {
  --baroni-choice-switch-track-width-md: ${rem(52)};
  --baroni-choice-size-md: ${rem(32)};
  --baroni-choice-min-height: ${rem(32)};
  --baroni-choice-switch-thumb-inset: ${rem(4)};
  --baroni-choice-color-switch-track: var(--baroni-color-background-surface-sunken);
  --baroni-choice-color-switch-thumb: var(--baroni-color-border-strong);
  --baroni-choice-color-border-checked: transparent;
}
baroni-switch::part(thumb) {
  transition-property: inset-inline-start, inline-size, block-size, background-color;
  transition-duration: var(--baroni-motion-duration-xl);
  transition-timing-function: var(--spring);
}
baroni-switch:not([checked], [disabled], [error-text]:not([error-text=""]))::part(control) {
  box-shadow: inset 0 0 0 ${rem(2)} var(--baroni-color-border-strong);
}
baroni-switch:not([checked], [size="sm"], [size="lg"])::part(thumb) {
  inset-inline-start: ${rem(8)};
  inline-size: ${rem(16)};
  block-size: ${rem(16)};
}

/* Slider: a thick track, a gap, and a thin upright handle. */
${slider('track', `
  background:
    radial-gradient(circle, var(--_fill) ${rem(2)}, transparent ${rem(2.5)}) right ${rem(6)} center / ${rem(5)} ${rem(5)} no-repeat,
    linear-gradient(var(--_dir), var(--_fill) calc(var(--_pct) - ${rem(8)}), transparent 0 calc(var(--_pct) + ${rem(8)}), var(--baroni-color-brand-subtle-active) 0);
`)}
${slider('thumb', `
  inline-size: ${rem(4)};
  block-size: ${rem(44)};
  margin-block-start: ${rem(-14)};
  border: 0;
  background: var(--_thumb-border);
`)}

/* Progress: the wave, a gap, and a dot at the end. */
baroni-progress:not([size="sm"])::part(track) {
  block-size: ${rem(10)};
  border-radius: 0;
  background:
    radial-gradient(circle, var(--_fill) ${rem(2)}, transparent ${rem(2.5)}) right center / ${rem(5)} ${rem(5)} no-repeat,
    linear-gradient(to right, transparent calc(var(--_pct, 0%) + ${rem(4)}), var(--baroni-color-brand-subtle-active) 0) center / 100% ${rem(4)} no-repeat;
}
baroni-progress:not([size="sm"]):dir(rtl)::part(track) { transform: scaleX(-1); direction: ltr; }
baroni-progress:not([size="sm"])::part(fill) {
  border-radius: 0;
  mask: ${wave} left center / ${rem(40)} ${rem(10)} repeat-x;
}

/* Connected button group. */
baroni-segment:not([checked]) { background: var(--baroni-color-background-surface-sunken); }
baroni-segment { transition-property: color, background-color, border-radius; }
baroni-segment:first-child { border-start-start-radius: ${rem(20)}; border-end-start-radius: ${rem(20)}; }
baroni-segment:last-child { border-start-end-radius: ${rem(20)}; border-end-end-radius: ${rem(20)}; }
baroni-segment[checked] { border-radius: ${rem(20)}; }
baroni-segment[checked]:hover { color: var(--baroni-color-text-on-brand); }

baroni-tab::part(indicator) { inset-inline: var(--baroni-space-md); border-radius: ${rem(3)} ${rem(3)} 0 0; }`;

/**
 * colors: semantic tokens the style changes, as [light, dark]. The contrast report reads them too.
 * theme: the color, font and grays the style starts with; people can change them.
 */
export const STYLES = {
  'ios-glass': {
    label: 'iOS Liquid Glass',
    file: 'ios-liquid-glass',
    basis: 'iOS 27',
    owner: 'Apple',
    summary: 'Bars, menus and dialogs are glass and blur what is behind them. Buttons are capsules, content sits in solid rounded groups.',
    rules: [
      'Glass is for what floats over content: bars, menus, dialogs, toasts and secondary buttons. Cards, tables and fields stay solid.',
      'Put something behind the glass. A sticky app header with content scrolling under it shows the effect; over a flat color it looks like a light panel.',
      'One tinted (primary) button per view.',
    ],
    theme: { seed: '#1d6df2', tint: 6, font: 'apple' },
    glass: true,
    colors: {
      'color.background.canvas': ['color.neutral.100', 'color.black'],
      'color.background.surface': ['color.white', 'color.neutral.950'],
      'color.background.surface-raised': ['color.white', 'color.neutral.900'],
      'color.background.surface-sunken': ['color.neutral.100', 'color.neutral.900'],
      // One step darker, so the blue of buttons can stay as bright as Apple's and links still pass AA on gray.
      'color.text.brand': ['color.brand.700', 'color.brand.300'],
      'color.text.brand-strong': ['color.brand.800', 'color.brand.200'],
      'color.text.link': ['color.brand.700', 'color.brand.300'],
      'color.text.link-hover': ['color.brand.800', 'color.brand.200'],
    },
    tokens: iosTokens,
    parts: iosParts,
  },
  android: {
    label: 'Android',
    file: 'android',
    basis: 'Android 17 and Material 3 Expressive',
    owner: 'Google',
    summary: 'Tonal surfaces tinted with the brand color, filled fields with the label inside, and controls that change shape when pressed.',
    rules: [
      'Separate areas with tonal surfaces, not with shadows.',
      'Use the tertiary button as the tonal button, next to one filled (primary) button.',
      'Keep a visible label on every field: it sits inside the box.',
    ],
    theme: { seed: '#6750a4', tint: 14, font: 'google' },
    colors: {
      'color.background.surface': ['color.neutral.50', 'color.neutral.950'],
      'color.background.surface-raised': ['color.neutral.100', 'color.neutral.900'],
      'color.background.surface-sunken': ['color.neutral.100', 'color.neutral.900'],
      'color.brand.default': ['color.brand.600', 'color.brand.300'],
      'color.brand.hover': ['color.brand.700', 'color.brand.200'],
      'color.brand.active': ['color.brand.800', 'color.brand.100'],
      'color.text.on-brand': ['color.white', 'color.brand.950'],
    },
    tokens: androidTokens,
    parts: androidParts,
  },
};

/** CSS of a style. scope: a selector, to restyle one area (which needs data-theme and data-density) instead of the page. */
export function styleCss(key, scope) {
  const { label, basis, owner, colors, tokens, parts } = STYLES[key];
  const semantic = Object.entries(colors).map(([token, [light, dark]]) => `  --baroni-${token.replaceAll('.', '-')}: light-dark(${cssVar(light)}, ${cssVar(dark)});`);
  return `/* ${label}, after ${basis}. Not made or endorsed by ${owner}. */
${scope ?? ':root:root,\n[data-theme][data-theme],\n[data-density][data-density]'} {
${semantic.join('\n')}
${tokens.trimStart().replace(/^/, '  ')}
}
${scope ? `${scope} {${parts}\n}` : parts.trimStart()}`;
}
