import { html } from 'lit';
import { page, section, code, byName, group, px } from './_shared.js';

export default {
  title: 'Foundations/Typography',
  parameters: { controls: { disable: true } },
};

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl'];
const HEADINGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];

export const Typography = {
  render: (_, { globals }) =>
    page(
      'Typography',
      html`Geist for interface text and Geist Mono for code, both under the SIL Open Font License 1.1. Font sizes follow 12, 14, 16, 18, 20, 24 and up; every line-height is a multiple of 4.`,
      html`
        ${section(
          'Families',
          '',
          html`<div class="bf-grid">
            <div class="bf-card">
              <div style="font-family:var(--baroni-font-family-sans);font-size:var(--baroni-text-3xl-size);line-height:var(--baroni-text-3xl-line-height)">Geist Aa Bb 123</div>
              ${code('--baroni-font-family-sans')}
            </div>
            <div class="bf-card">
              <div style="font-family:var(--baroni-font-family-mono);font-size:var(--baroni-text-3xl-size);line-height:var(--baroni-text-3xl-line-height)">Mono {0} =&gt;</div>
              ${code('--baroni-font-family-mono')}
            </div>
          </div>`,
        )}
        ${section(
          'Type scale',
          '',
          html`<table class="bf-table">
            <thead><tr><th>Token</th><th>Size / line-height</th><th>Sample</th></tr></thead>
            <tbody>
              ${SIZES.map(
                (s) => html`<tr>
                  <td>${code(`--baroni-text-${s}-size`)}</td>
                  <td>${px(byName[`text.${s}.size`], globals)} / ${px(byName[`text.${s}.line-height`], globals)}</td>
                  <td style="font-size:var(--baroni-text-${s}-size);line-height:var(--baroni-text-${s}-line-height)">The quick brown fox</td>
                </tr>`,
              )}
            </tbody>
          </table>`,
        )}
        ${section(
          'Headings',
          'Aliases to the type scale, semibold with slightly tight tracking.',
          html`<div class="bf-card">
            ${HEADINGS.map(
              (h) => html`<div style="display:flex;gap:var(--baroni-space-lg);align-items:baseline;margin-block:var(--baroni-space-xs)">
                <span class="bf-muted" style="inline-size:2rem">${h.toUpperCase()}</span>
                <span style="font-size:var(--baroni-heading-${h}-size);line-height:var(--baroni-heading-${h}-line-height);font-weight:var(--baroni-heading-weight);letter-spacing:var(--baroni-heading-letter-spacing)">Design system</span>
              </div>`,
            )}
          </div>`,
        )}
        ${section(
          'Weights',
          '',
          html`<div class="bf-grid">
            ${group('text.weight').map(
              (t) => html`<div class="bf-card">
                <div style="font-weight:var(${t.cssVar});font-size:var(--baroni-text-2xl-size);line-height:var(--baroni-text-2xl-line-height)">${t.name.split('.').pop()} ${t.value}</div>
                ${code(t.cssVar)}
              </div>`,
            )}
          </div>`,
        )}
      `,
    ),
};
