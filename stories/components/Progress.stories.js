import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-progress/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A bar that shows how far a task has gone. Without a value it is indeterminate.';
const stack = (content) => html`<div style="display:grid;gap:var(--baroni-space-lg);max-inline-size:28rem">${content}</div>`;

export default { title: 'Components/Progress', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Uploading report.pdf', value: 40, max: 100, showValue: true, hideLabel: false, variant: 'brand', size: 'md' },
  argTypes: { variant: { control: 'select', options: ['brand', 'success', 'warning', 'danger'] }, size: { control: 'inline-radio', options: ['sm', 'md'] } },
  render: (a) =>
    page(
      'Progress',
      intro,
      html`<div class="bf-card" style="max-inline-size:28rem">
        <baroni-progress label=${a.label} .value=${a.value} max=${a.max} ?show-value=${a.showValue} ?hide-label=${a.hideLabel} variant=${a.variant} size=${a.size}></baroni-progress>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Progress overview',
      intro,
      html`
        ${section(
          'Determinate',
          html`Set ${code('value')} (0 to ${code('max')}). ${code('show-value')} adds the percentage.`,
          stack(html`
            <baroni-progress data-p="value" label="Uploading report.pdf" value="40" show-value></baroni-progress>
            <baroni-progress data-p="max" label="Storage used" value="7.5" max="10" show-value></baroni-progress>
          `),
        )}
        ${section('Indeterminate', html`Leave out ${code('value')} while the amount is unknown.`, stack(html`<baroni-progress data-p="indeterminate" label="Preparing export"></baroni-progress>`))}
        ${section(
          'Variants',
          'Say the status in the label too; color only reinforces it.',
          stack(
            ['brand', 'success', 'warning', 'danger'].map(
              (v) => html`<baroni-progress data-variant=${v} variant=${v} label=${v[0].toUpperCase() + v.slice(1)} value="60" show-value></baroni-progress>`,
            ),
          ),
        )}
        ${section(
          'Sizes and hidden label',
          html`${code('sm')} is 4px, ${code('md')} 8px. ${code('hide-label')} keeps the name for screen readers only.`,
          stack(html`
            <baroni-progress data-size="sm" size="sm" label="Small" value="30"></baroni-progress>
            <baroni-progress data-size="md" label="Medium" value="30"></baroni-progress>
            <baroni-progress data-p="hidden" label="Step 2 of 4" hide-label value="50"></baroni-progress>
          `),
        )}
        ${section('Right to left', 'The bar fills from the start edge.', html`<div dir="rtl" style="max-inline-size:28rem"><baroni-progress data-p="rtl" label="تحميل" value="25"></baroni-progress></div>`)}
      `,
      'Components',
    ),
};
