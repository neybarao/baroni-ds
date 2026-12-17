import { html } from 'lit';
import { parse, wcagContrast } from 'culori';
import pairsFile from '@neybarao/baroni-tokens/contrast-pairs.json';
import { page, section, code, group, byName, valueIn } from './_shared.js';

export default {
  title: 'Foundations/Color',
  parameters: { controls: { disable: true } },
};

const PALETTES = ['brand', 'neutral', 'danger', 'success', 'warning', 'info'];
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

export const Palettes = {
  render: () =>
    page(
      'Color palettes',
      'Primitive OKLCH scales from 50 (lightest) to 950 (darkest), each generated from one seed color and kept inside the sRGB gamut. Components never use these directly: they use the semantic colors.',
      html`${PALETTES.map((p) =>
        section(
          p,
          '',
          html`<div class="bf-scale">
            ${STEPS.map((s) => {
              const t = byName[`color.${p}.${s}`];
              const fg = s >= 500 ? 'var(--baroni-color-white)' : 'var(--baroni-color-neutral-950)';
              return html`<div class="bf-step" style="background:var(${t.cssVar});color:${fg}">
                <strong>${s}</strong><span>${t.source.hex}</span>
              </div>`;
            })}
          </div>
          <p class="bf-muted" style="margin-top:var(--baroni-space-xs)">${code(`--baroni-color-${p}-{step}`)}</p>`,
        ),
      )}`,
    ),
};

const SEMANTIC_GROUPS = [
  ['background', 'Backgrounds'],
  ['text', 'Text'],
  ['border', 'Borders'],
  ['brand', 'Brand'],
  ['feedback', 'Feedback'],
];

export const Semantic = {
  render: (_, { globals }) =>
    page(
      'Semantic colors',
      'Colors named by their job. Each one points at a primitive step and changes between light and dark themes. The swatches follow the Theme menu in the toolbar.',
      html`${SEMANTIC_GROUPS.map(([g, title]) =>
        section(
          title,
          '',
          html`<div class="bf-grid">
            ${group(`color.${g}`).filter((t) => t.tier === 'semantic').map(
              (t) => html`<div class="bf-swatch">
                <div class="bf-chip" style="background:var(${t.cssVar})"></div>
                <div>
                  <div>${t.name.replace('color.', '')}</div>
                  <div class="bf-muted">${(globals.theme === 'dark' ? t.modes.dark : t.modes.light).source.replace(/[{}]/g, '')}</div>
                  ${t.description ? html`<div class="bf-muted">${t.description}</div>` : ''}
                </div>
              </div>`,
            )}
          </div>`,
        ),
      )}`,
    ),
};

export const Contrast = {
  render: (_, { globals }) => {
    const rows = pairsFile.pairs.map((p) => {
      const fg = byName[p.foreground];
      const bg = byName[p.background];
      const ratio = wcagContrast(parse(valueIn(fg, globals)), parse(valueIn(bg, globals)));
      return { ...p, fg, bg, ratio };
    });
    const failing = rows.filter((r) => r.ratio < r.min).length;
    return page(
      'Contrast (WCAG AA)',
      html`Every pair below must reach 4.5:1 for text and 3:1 for borders and focus rings that identify controls. The same list (${code('packages/tokens/contrast-pairs.json')}) is checked automatically in the tests, so a color change that breaks AA fails the build. ${failing === 0 ? html`<span class="bf-pass">All ${rows.length} pairs pass in this theme.</span>` : html`<span class="bf-fail">${failing} pairs fail.</span>`}`,
      html`<table class="bf-table">
        <thead>
          <tr><th>Sample</th><th>Foreground</th><th>Background</th><th>Ratio</th><th>Minimum</th></tr>
        </thead>
        <tbody>
          ${rows.map(
            (r) => html`<tr>
              <td>
                <div style="background:var(${r.bg.cssVar});color:var(${r.fg.cssVar});padding:var(--baroni-space-xs) var(--baroni-space-sm);border-radius:var(--baroni-radius-sm);${r.use === 'non-text' ? `box-shadow: inset 0 0 0 2px var(${r.fg.cssVar});color:var(--baroni-color-text-primary)` : ''}">
                  ${r.use === 'text' ? 'Aa Sample' : 'Border'}
                </div>
              </td>
              <td>${code(r.foreground.replace('color.', ''))}</td>
              <td>${code(r.background.replace('color.', ''))}</td>
              <td class=${r.ratio >= r.min ? 'bf-pass' : 'bf-fail'}>${r.ratio.toFixed(2)}:1</td>
              <td>${r.min}:1 ${r.use === 'text' ? 'text' : 'UI'}</td>
            </tr>`,
          )}
        </tbody>
      </table>`,
    );
  },
};
