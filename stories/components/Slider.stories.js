import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-slider/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Pick a number in a range by dragging a thumb or with the arrow keys.';
const percent = (v) => `${v}%`;

export default { title: 'Components/Slider', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Volume', value: 40, min: 0, max: 100, step: 1, showValue: true, disabled: false, helpText: '', errorText: '' },
  render: (a) =>
    page(
      'Slider',
      intro,
      html`<div class="bf-card" style="max-inline-size:24rem">
        <baroni-slider label=${a.label} value=${a.value} min=${a.min} max=${a.max} step=${a.step} ?show-value=${a.showValue} ?disabled=${a.disabled} help-text=${a.helpText} error-text=${a.errorText}></baroni-slider>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Slider overview',
      intro,
      html`
        ${section(
          'Basics',
          html`${code('show-value')} displays the value; ${code('valueFormatter')} formats it and sets ${code('aria-valuetext')}.`,
          html`<div style="display:grid;gap:var(--baroni-space-xl);max-inline-size:24rem">
            <baroni-slider data-case="volume" label="Volume" value="40" show-value .valueFormatter=${percent}></baroni-slider>
            <baroni-slider data-case="price" label="Maximum price" min="0" max="500" step="50" value="200" show-value help-text="Steps of 50."></baroni-slider>
            <baroni-slider data-case="default" label="No value set"></baroni-slider>
          </div>`,
        )}
        ${section(
          'Tick marks',
          html`${code('tick-step')} draws a mark every so many units; ${code('tick-labels')} writes the value under each mark. They are decorative: the value is still announced by the input.`,
          html`<div style="display:grid;gap:var(--baroni-space-xl);max-inline-size:24rem">
            <baroni-slider data-case="ticks" label="Rating" min="0" max="10" value="6" tick-step="1"></baroni-slider>
            <baroni-slider data-case="tick-labels" label="Opacity" value="50" step="25" tick-step="25" tick-labels .valueFormatter=${percent}></baroni-slider>
          </div>`,
        )}
        ${section(
          'States',
          '',
          html`<div style="display:grid;gap:var(--baroni-space-xl);max-inline-size:24rem">
            <baroni-slider data-case="disabled" label="Disabled" value="30" disabled></baroni-slider>
            <baroni-slider data-case="error" label="Budget" value="90" error-text="Above your monthly limit."></baroni-slider>
          </div>`,
        )}
        ${section(
          'In a form',
          html`Submits ${code('name=value')} and returns to its initial value on reset.`,
          html`<form data-form style="display:grid;gap:var(--baroni-space-sm);max-inline-size:24rem">
            <baroni-slider label="Brightness" name="brightness" value="70" show-value></baroni-slider>
            <div><button type="reset">Reset</button></div>
          </form>`,
        )}
        ${section(
          'Right to left',
          'The fill starts on the right and the arrow keys follow the native input.',
          html`<div dir="rtl" style="max-inline-size:24rem"><baroni-slider data-case="rtl" label="Volume" value="25" tick-step="25" tick-labels></baroni-slider></div>`,
        )}
      `,
      'Components',
    ),
};
