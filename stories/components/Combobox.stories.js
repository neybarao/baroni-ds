import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-combobox/index.ts';
import { page, section, code } from '../foundations/_shared.js';
import { COUNTRIES } from './_countries.js';

const intro = 'A text field with a list of options that filters as you type.';
const options = (disabled = []) => COUNTRIES.map(([v, l]) => html`<option value=${v} ?disabled=${disabled.includes(v)}>${l}</option>`);

const CITIES = ['Amsterdam', 'Barcelona', 'Berlin', 'Bogotá', 'Buenos Aires', 'Lisbon', 'London', 'Madrid', 'Mexico City', 'Paris', 'Porto', 'Rio de Janeiro', 'Rome', 'São Paulo', 'Tokyo'];
const fold = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
/** Fake server search: answers after a short wait, at most 8 matches; "error" fails. */
const searchCities = (query, signal) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (query === 'error') return reject(new Error('Server error'));
      resolve(CITIES.filter((c) => fold(c).includes(fold(query))).slice(0, 8).map((c) => ({ value: c.toLowerCase().replace(/\s+/g, '-'), label: c })));
    }, 400);
    signal.addEventListener('abort', () => clearTimeout(timer));
  });

export default { title: 'Components/Combobox', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Country', placeholder: 'Start typing', size: 'md', allowCustom: false, required: false, disabled: false, helpText: '', errorText: '' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (a) =>
    page(
      'Combobox',
      intro,
      html`<div class="bf-card" style="max-inline-size:24rem;min-block-size:24rem">
        <baroni-combobox label=${a.label} placeholder=${a.placeholder} size=${a.size} ?allow-custom=${a.allowCustom} ?required=${a.required} ?disabled=${a.disabled} help-text=${a.helpText} error-text=${a.errorText}>${options()}</baroni-combobox>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Combobox overview',
      intro,
      html`
        ${section(
          'Filtering',
          html`Typing filters by "contains", ignoring case and accents ("sao" finds São Tomé). Disabled options stay visible but can't be chosen.`,
          html`<div style="display:grid;gap:var(--baroni-space-xl);max-inline-size:24rem">
            <baroni-combobox data-case="country" label="Country" name="country" placeholder="Start typing" help-text="Choose where you live.">${options(['ca'])}</baroni-combobox>
            <baroni-combobox data-case="preset" label="Shipping country" value="pt">${options()}</baroni-combobox>
          </div>`,
        )}
        ${section(
          'Groups',
          html`Wrap options in ${code('<optgroup label>')}, as in a select. Each group gets a label and ${code('role="group"')}; a disabled group disables its options.`,
          html`<div style="max-inline-size:24rem">
            <baroni-combobox data-case="groups" label="Time zone" placeholder="Search time zones">
              <optgroup label="Americas"><option value="America/Sao_Paulo">São Paulo</option><option value="America/New_York">New York</option><option value="America/Mexico_City">Mexico City</option></optgroup>
              <optgroup label="Europe"><option value="Europe/Lisbon">Lisbon</option><option value="Europe/Paris">Paris</option></optgroup>
              <optgroup label="Asia (not available)" disabled><option value="Asia/Tokyo">Tokyo</option></optgroup>
            </baroni-combobox>
          </div>`,
        )}
        ${section(
          'Options from a server',
          html`Set ${code('loadOptions')} to a function that returns the options for the typed text (it gets an ${code('AbortSignal')} for outdated queries). The list shows a loading row and announces the result.`,
          html`<div style="max-inline-size:24rem">
            <baroni-combobox data-case="async" label="City" placeholder="Search cities" load-delay="100" .loadOptions=${searchCities}></baroni-combobox>
          </div>`,
        )}
        ${section(
          'Free text',
          html`With ${code('allow-custom')}, text that matches no option is kept as the value.`,
          html`<div style="max-inline-size:24rem">
            <baroni-combobox data-case="custom" label="Tag" allow-custom><option>design</option><option>research</option><option>engineering</option></baroni-combobox>
          </div>`,
        )}
        ${section(
          'States',
          '',
          html`<div style="display:grid;gap:var(--baroni-space-xl);max-inline-size:24rem">
            <baroni-combobox data-case="disabled" label="Disabled" value="br" disabled>${options()}</baroni-combobox>
            <baroni-combobox data-case="error" label="Billing country" required error-text="Choose a country.">${options()}</baroni-combobox>
          </div>`,
        )}
        ${section(
          'In a form',
          html`Submits the option value and restores the initial value on reset.`,
          html`<form data-form style="display:grid;gap:var(--baroni-space-sm);max-inline-size:24rem">
            <baroni-combobox label="Office" name="office" value="lisbon"><option value="lisbon">Lisbon</option><option value="sp">São Paulo</option><option value="luanda">Luanda</option></baroni-combobox>
            <div><button type="reset">Reset</button> <button type="submit">Submit</button></div>
          </form>
          <div style="block-size:16rem"></div>`,
        )}
      `,
      'Components',
    ),
};
