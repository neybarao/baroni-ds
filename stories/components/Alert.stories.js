import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-alert/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'An important message inside the page: a notice, a warning or an error summary. For short-lived messages, use a toast.';
const VARIANTS = ['neutral', 'info', 'success', 'warning', 'danger'];
const COPY = {
  neutral: ['Scheduled maintenance', 'The dashboard will be read-only on Sunday from 2:00 to 3:00.'],
  info: ['New version available', 'Reload the page to get the latest features.'],
  success: ['Payment received', 'We sent the receipt to your email.'],
  warning: ['Trial ends in 3 days', 'Add a payment method to keep your projects.'],
  danger: ['Payment failed', 'Your card was declined. Try another card.'],
};
const stack = (content) => html`<div style="display:grid;gap:var(--baroni-space-md);max-inline-size:40rem">${content}</div>`;

export default { title: 'Components/Alert', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { variant: 'info', heading: 'New version available', message: 'Reload the page to get the latest features.', dismissible: false, hideIcon: false },
  argTypes: { variant: { control: 'select', options: VARIANTS } },
  render: (a) =>
    page(
      'Alert',
      intro,
      stack(html`<baroni-alert variant=${a.variant} heading=${a.heading} ?dismissible=${a.dismissible} ?hide-icon=${a.hideIcon}>${a.message}</baroni-alert>`),
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Alert overview',
      intro,
      html`
        ${section(
          'Variants',
          'Each variant has its own colors and icon. The heading and message say what happened, so the meaning never depends on color.',
          stack(VARIANTS.map((v) => html`<baroni-alert data-variant=${v} variant=${v} heading=${COPY[v][0]}>${COPY[v][1]}</baroni-alert>`)),
        )}
        ${section(
          'Message only',
          'Without a heading, the message sits next to the icon.',
          stack(html`<baroni-alert data-plain variant="success">Changes saved.</baroni-alert>`),
        )}
        ${section(
          'With actions',
          html`Buttons in the ${code('actions')} slot appear below the message.`,
          stack(html`<baroni-alert data-actions variant="warning" heading="Trial ends in 3 days">
            Add a payment method to keep your projects.
            <baroni-button slot="actions" size="sm" variant="secondary" type="button">Add payment method</baroni-button>
            <baroni-button slot="actions" size="sm" variant="ghost" type="button">Remind me later</baroni-button>
          </baroni-alert>`),
        )}
        ${section(
          'Dismissible',
          html`${code('dismissible')} adds a close button. Closing fires ${code('baroni-close')} and hides the alert.`,
          stack(html`<baroni-alert data-dismissible variant="info" dismissible heading="Tip">You can drag cards between columns.</baroni-alert>`),
        )}
        ${section(
          'Announced alerts',
          html`Alerts added after the page loads use ${code('live="polite"')} or ${code('live="assertive"')} so screen readers read them.`,
          stack(html`<div data-live-demo style="display:grid;gap:var(--baroni-space-md)">
            <div><baroni-button type="button" variant="secondary" @click=${(e) => {
              const box = e.target.closest('[data-live-demo]');
              const a = document.createElement('baroni-alert');
              a.setAttribute('variant', 'danger');
              a.setAttribute('live', 'assertive');
              a.setAttribute('data-live', '');
              a.textContent = 'Could not save. Check your connection and try again.';
              box.append(a);
            }}>Show an error</baroni-button></div>
          </div>`),
        )}
      `,
      'Components',
    ),
};
