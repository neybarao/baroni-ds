import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-number-field/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Enter a number by typing or with the decrease and increase buttons. Arrow keys step through the range.';
const brl = { style: 'currency', currency: 'BRL' };

export default { title: 'Components/Number field', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Quantity', value: 1, min: 1, max: 10, step: 1, size: 'md', hideSteppers: false, disabled: false, readonly: false, helpText: '', errorText: '' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (a) =>
    page(
      'Number field',
      intro,
      html`<div class="bf-card" style="max-inline-size:20rem">
        <baroni-number-field
          label=${a.label}
          value=${a.value}
          min=${a.min}
          max=${a.max}
          step=${a.step}
          size=${a.size}
          ?hide-steppers=${a.hideSteppers}
          ?disabled=${a.disabled}
          ?readonly=${a.readonly}
          help-text=${a.helpText}
          error-text=${a.errorText}
        ></baroni-number-field>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Number field overview',
      intro,
      html`
        ${section(
          'Basics',
          html`${code('min')}, ${code('max')} and ${code('step')} set the range; typed values are clamped when committed.`,
          html`<div style="display:grid;gap:var(--baroni-space-lg);max-inline-size:20rem">
            <baroni-number-field data-case="qty" label="Quantity" value="1" min="1" max="10" help-text="From 1 to 10."></baroni-number-field>
            <baroni-number-field data-case="weight" label="Weight (kg)" step="0.5" min="0" placeholder="0"></baroni-number-field>
            <baroni-number-field data-case="plain" label="Guests" hide-steppers min="0"></baroni-number-field>
          </div>`,
        )}
        ${section(
          'Formatting and language',
          html`${code('formatOptions')} formats the text with Intl; typing follows the page language (a comma is the decimal separator in Portuguese).`,
          html`<div lang="pt-BR" style="display:grid;gap:var(--baroni-space-lg);max-inline-size:20rem">
            <baroni-number-field data-case="price" label="Preço" value="19.9" min="0" step="0.5" .formatOptions=${brl} decrease-label="Diminuir" increase-label="Aumentar"></baroni-number-field>
            <baroni-number-field data-case="ptbr" label="Altura (m)" value="1.75" step="0.01"></baroni-number-field>
          </div>`,
        )}
        ${section(
          'Sizes and states',
          '',
          html`<div style="display:grid;gap:var(--baroni-space-lg);max-inline-size:20rem">
            <baroni-number-field size="sm" label="Small" value="2"></baroni-number-field>
            <baroni-number-field size="lg" label="Large" value="2"></baroni-number-field>
            <baroni-number-field data-case="disabled" label="Disabled" value="3" disabled></baroni-number-field>
            <baroni-number-field data-case="readonly" label="Read only" value="3" readonly></baroni-number-field>
            <baroni-number-field data-case="error" label="Seats" value="12" error-text="Only 10 seats left."></baroni-number-field>
          </div>`,
        )}
        ${section(
          'In a form',
          html`Submits the plain number and returns to its initial value on reset.`,
          html`<form data-form style="display:grid;gap:var(--baroni-space-sm);max-inline-size:20rem">
            <baroni-number-field label="Tickets" name="tickets" value="2" min="1" max="8" required></baroni-number-field>
            <div><button type="reset">Reset</button></div>
          </form>`,
        )}
      `,
      'Components',
    ),
};
