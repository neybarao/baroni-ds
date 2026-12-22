import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-range-slider/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Pick a range with two thumbs on one track, for filters such as price or dates.';
const usd = (v) => `$${v}`;

export default { title: 'Components/Range slider', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Price', min: 0, max: 500, step: 10, valueStart: 100, valueEnd: 300, showValue: true, disabled: false, helpText: '', errorText: '' },
  render: (a) =>
    page(
      'Range slider',
      intro,
      html`<div class="bf-card" style="max-inline-size:24rem">
        <baroni-range-slider
          label=${a.label}
          min=${a.min}
          max=${a.max}
          step=${a.step}
          value-start=${a.valueStart}
          value-end=${a.valueEnd}
          ?show-value=${a.showValue}
          ?disabled=${a.disabled}
          help-text=${a.helpText}
          error-text=${a.errorText}
          .valueFormatter=${usd}
        ></baroni-range-slider>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Range slider overview',
      intro,
      html`
        ${section(
          'Basics',
          html`${code('value-start')} and ${code('value-end')} set the range; a thumb stops at the other one. ${code('valueFormatter')} formats the display and what screen readers say.`,
          html`<div style="display:grid;gap:var(--baroni-space-xl);max-inline-size:24rem">
            <baroni-range-slider data-case="price" label="Price" min="0" max="500" step="10" value-start="100" value-end="300" show-value .valueFormatter=${usd}></baroni-range-slider>
            <baroni-range-slider data-case="default" label="No values set" help-text="Starts at the full range."></baroni-range-slider>
          </div>`,
        )}
        ${section(
          'States',
          '',
          html`<div style="display:grid;gap:var(--baroni-space-xl);max-inline-size:24rem">
            <baroni-range-slider data-case="disabled" label="Disabled" value-start="20" value-end="60" disabled></baroni-range-slider>
            <baroni-range-slider data-case="error" label="Age" min="18" max="99" value-start="18" value-end="99" error-text="Narrow the range to search."></baroni-range-slider>
          </div>`,
        )}
        ${section(
          'In a form',
          html`Submits the start and the end as two entries with the same ${code('name')}.`,
          html`<form data-form style="display:grid;gap:var(--baroni-space-sm);max-inline-size:24rem">
            <baroni-range-slider data-case="nights" label="Nights" name="nights" min="1" max="14" value-start="3" value-end="7" show-value tick-step="1"></baroni-range-slider>
            <div><button type="reset">Reset</button></div>
          </form>`,
        )}
        ${section(
          'Right to left',
          '',
          html`<div dir="rtl" style="max-inline-size:24rem"><baroni-range-slider data-case="rtl" label="Volume" value-start="25" value-end="75" tick-step="25" tick-labels></baroni-range-slider></div>`,
        )}
      `,
      'Components',
    ),
};
