import { html } from 'lit';
import { page, section, code, group } from './_shared.js';

export default {
  title: 'Foundations/Motion',
  parameters: { controls: { disable: true } },
};

const replay = (e) => {
  const root = e.currentTarget.closest('.bf-page');
  root.querySelectorAll('[data-move]').forEach((el) => {
    el.style.transform = el.style.transform ? '' : 'translateX(calc(100% * 4))';
  });
};

export const Motion = {
  render: () =>
    page(
      'Motion',
      html`Durations and easing curves. When the user turns on “reduce motion” in the operating system, every duration becomes ${code('0ms')} automatically.`,
      html`
        <button
          @click=${replay}
          style="font:inherit;cursor:pointer;color:var(--baroni-color-text-on-brand);background:var(--baroni-color-brand-default);border:0;border-radius:var(--baroni-radius-md);padding:var(--baroni-space-xs) var(--baroni-space-md);margin-block-end:var(--baroni-space-lg)"
        >
          Play
        </button>
        ${section(
          'Durations',
          'Shown with the standard easing.',
          html`<table class="bf-table"><tbody>
            ${group('motion.duration').map(
              (t) => html`<tr>
                <td style="inline-size:16rem">${code(t.cssVar)}</td>
                <td style="inline-size:6rem">${t.value}</td>
                <td><div data-move class="bf-bar" style="inline-size:20%;transition:transform var(${t.cssVar}) var(--baroni-motion-easing-standard)"></div></td>
              </tr>`,
            )}
          </tbody></table>`,
        )}
        ${section(
          'Easing',
          'Shown over the xl duration (300ms).',
          html`<table class="bf-table"><tbody>
            ${group('motion.easing').map(
              (t) => html`<tr>
                <td style="inline-size:16rem">${code(t.cssVar)}<div class="bf-muted">${t.description}</div></td>
                <td style="inline-size:12rem">${code(t.value)}</td>
                <td><div data-move class="bf-bar" style="inline-size:20%;transition:transform var(--baroni-motion-duration-xl) var(${t.cssVar})"></div></td>
              </tr>`,
            )}
          </tbody></table>`,
        )}
      `,
    ),
};
