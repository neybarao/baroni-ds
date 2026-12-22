import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-time-field/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A field for a time of day. It uses the browser\'s time input, so typing and the picker follow the person\'s language.';
const box = (content) => html`<div style="display:grid;gap:var(--baroni-space-lg);padding-block:var(--baroni-space-lg);max-inline-size:20rem">${content}</div>`;

export default { title: 'Components/Time field', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Start time', value: '09:30', size: 'md', step: 60 },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (a) => page('Time field', intro, box(html`<baroni-time-field label=${a.label} value=${a.value} size=${a.size} step=${a.step}></baroni-time-field>`), 'Components'),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Time field',
      intro,
      html`
        ${section('Default', html`The value is 24-hour ${code('HH:MM')}, whatever the person sees.`, box(html`<baroni-time-field data-t="default" label="Start time" name="start" help-text="Your local time"></baroni-time-field>`))}
        ${section(
          'Range and step',
          html`${code('min')}, ${code('max')} and ${code('step')} (seconds) limit the time; values outside are invalid.`,
          box(html`<baroni-time-field data-t="range" label="Appointment" min="08:00" max="18:00" step="900" value="09:15" help-text="Between 8:00 and 18:00, every 15 minutes"></baroni-time-field>`),
        )}
        ${section('Seconds', html`${code('step="1"')} shows seconds.`, box(html`<baroni-time-field data-t="seconds" label="Lap time" step="1" value="00:01:30"></baroni-time-field>`))}
        ${section(
          'States',
          html`Required, error, read-only and disabled, as in the other fields.`,
          box(html`
            <baroni-time-field data-t="required" label="Pickup" required></baroni-time-field>
            <baroni-time-field data-t="error" label="Delivery" value="22:00" error-text="We deliver until 20:00."></baroni-time-field>
            <baroni-time-field data-t="readonly" label="Opens at" value="08:00" readonly></baroni-time-field>
            <baroni-time-field data-t="disabled" label="Closes at" value="18:00" disabled></baroni-time-field>
          `),
        )}
        ${section(
          'Sizes',
          html`${code('sm')}, ${code('md')} and ${code('lg')}.`,
          box(html`
            <baroni-time-field label="Small" size="sm" value="07:45"></baroni-time-field>
            <baroni-time-field label="Medium" value="07:45"></baroni-time-field>
            <baroni-time-field label="Large" size="lg" value="07:45"></baroni-time-field>
          `),
        )}
        ${section(
          'In a form',
          html`The time is submitted under ${code('name')}.`,
          html`<form data-t="form" style="display:grid;gap:var(--baroni-space-md);max-inline-size:20rem;padding-block:var(--baroni-space-lg)">
            <baroni-time-field label="Meeting" name="meeting" value="14:00"></baroni-time-field>
          </form>`,
        )}
      `,
      'Components',
    ),
};
