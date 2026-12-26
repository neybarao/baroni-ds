// Behavior of the playground. The theme lives in one object; every change renders it again and keeps it in the
// address, so a link (or a reload) brings the same theme back.
import { isDark, onThemeChange } from './chrome.js';
import { withoutTransitions } from './main.js';
import '@fontsource-variable/inter';
import '@fontsource-variable/figtree';
import '@fontsource-variable/google-sans-flex';
import '@fontsource-variable/source-serif-4';
import { contrastReport, DEFAULTS, designMd, FONTS, fromQuery, normalize, paletteFor, themeCss, toHex, toQuery, withStyle } from '../landing/theme.js';
import { colorsIn } from '../playground/image-colors.js';
import './landing.css';
import './playground.css';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const control = (key) => $(`[data-control="${key}"]`);
const sheet = document.head.appendChild(document.createElement('style'));

let theme = fromQuery(location.hash.slice(1));

function set(change) {
  const { style } = theme;
  theme = normalize({ ...theme, ...change });
  if (theme.style !== style) withoutTransitions();
  render();
  const query = toQuery(theme);
  history.replaceState(null, '', query ? `#${query}` : location.pathname);
}

function render() {
  const palette = paletteFor(theme.seed, theme.tint, theme.style);
  sheet.textContent = themeCss(theme, palette);
  document.documentElement.dataset.corners = theme.radius;
  $$('.pane').forEach((p) => (p.dataset.density = theme.density));

  const styled = theme.style !== DEFAULTS.style;
  document.documentElement.dataset.styled = theme.style;
  control('style').value = theme.style;
  $('[data-style-note]').textContent = styled ? $(`[data-style-text="${theme.style}"]`).content.textContent : 'The look of the system itself.';
  for (const fixed of [control('radius'), $('[data-pill]'), $('[data-shadows]')]) fixed.disabled = styled;

  // Controls, so shuffle, reset, links and logos show their choice.
  $$('[data-seed]').forEach((i) => (i.checked = i.value === theme.seed));
  const custom = $('[data-seed-custom]');
  custom.value = theme.seed;
  custom.closest('.seed').toggleAttribute('data-active', !$$('[data-seed]').some((i) => i.checked));
  $('[data-seed-text]').value = theme.seed;
  $('[data-seed-text]').errorText = '';
  $('[data-tint]').value = theme.tint;
  $('[data-font]').value = theme.font;
  control('radius').value = theme.radius;
  control('density').value = theme.density;
  $('[data-pill]').checked = theme.pill;
  $('[data-shadows]').checked = theme.shadows;
  $$('.found-colors button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.color === theme.seed)));
  $('[data-seed-note]').textContent = palette.exact
    ? `${theme.seed} is in the scale as is.`
    : `${theme.seed} sets the hue. The color itself is not in the scale, because text would be hard to read.`;

  renderContrast(contrastReport(palette, theme.style));
  renderExport();
}

const cell = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
function renderContrast(report) {
  const passed = report.filter((p) => p.pass).length;
  $('[data-contrast-count]').textContent = `${passed}/${report.length}`;
  $('[data-contrast-title]').textContent = passed === report.length ? `All ${report.length} color pairs pass WCAG AA` : `${passed} of ${report.length} color pairs pass WCAG AA`;
  const rows = [...report].sort((a, b) => a.ratio / a.min - b.ratio / b.min).map((p) => {
    const name = cell('th', '');
    name.scope = 'row';
    // Text pairs show text; pairs for borders and focus rings show a ring.
    const chip = cell('span', p.min < 4.5 ? '' : 'Aa');
    chip.className = p.min < 4.5 ? 'pair-chip pair-ring' : 'pair-chip';
    chip.ariaHidden = 'true';
    chip.style.cssText = `color:${p.fg};background:${p.bg}`;
    const label = cell('span', `${p.foreground.replace('color.', '')} on ${p.background.replace('color.', '')}`);
    name.append(chip, label);
    const row = document.createElement('tr');
    row.append(name, cell('td', p.theme === 'light' ? 'Light' : 'Dark'), cell('td', `${p.min}:1`), cell('td', `${(Math.floor(p.ratio * 100) / 100).toFixed(2)}:1`));
    return row;
  });
  $('[data-contrast-rows]').replaceChildren(...rows);
}

const outputs = {
  css: { file: 'theme.css', type: 'text/css', text: () => themeCss(theme) || '/* This theme uses the defaults of the system. Change something to get CSS. */\n' },
  md: { file: 'design.md', type: 'text/markdown', text: () => designMd(theme, $('[data-name]').value) },
};
function renderExport() {
  for (const [key, o] of Object.entries(outputs)) $(`[data-output="${key}"]`).textContent = o.text();
}
$('[data-name]').addEventListener('input', renderExport);
$$('[data-download]').forEach((b) =>
  b.addEventListener('click', () => {
    const { file, type, text } = outputs[b.dataset.download];
    const url = URL.createObjectURL(new Blob([text()], { type }));
    Object.assign(document.createElement('a'), { href: url, download: file }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }),
);

// Style.
control('style').addEventListener('change', (e) => set(withStyle(theme, e.currentTarget.value)));

// Color.
$$('[data-seed]').forEach((i) => i.addEventListener('change', () => set({ seed: i.value })));
$('[data-seed-custom]').addEventListener('input', (e) => set({ seed: e.currentTarget.value }));
$('[data-seed-text]').addEventListener('change', (e) => {
  const hex = toHex(e.currentTarget.value);
  if (hex) set({ seed: hex });
  else e.currentTarget.errorText = 'This is not a color. Try #1d5fd1.';
});
$('[data-tint]').addEventListener('input', (e) => set({ tint: e.currentTarget.value }));

$('[data-logo]').addEventListener('change', async (e) => {
  const [file] = e.currentTarget.files;
  const box = $('[data-found]');
  if (!file) {
    box.hidden = true;
    return;
  }
  let colors = [];
  try {
    colors = await colorsIn(file);
  } catch {
    window.toast('The browser could not open this image. Try a PNG, JPG or SVG.', { variant: 'danger' });
    return;
  }
  box.hidden = colors.length === 0;
  if (!colors.length) {
    window.toast('This image has no colors, only black, white or gray.');
    return;
  }
  $('.found-colors').replaceChildren(
    ...colors.map((color) => {
      const b = document.createElement('button');
      Object.assign(b, { type: 'button', ariaLabel: `Use ${color}`, title: color });
      b.dataset.color = color;
      b.style.setProperty('--seed', color);
      b.addEventListener('click', () => set({ seed: color }));
      return b;
    }),
  );
  set({ seed: colors[0] });
});

// Type, shape and space.
$('[data-font]').addEventListener('change', (e) => set({ font: e.currentTarget.value }));
control('radius').addEventListener('change', (e) => set({ radius: e.currentTarget.value }));
control('density').addEventListener('change', (e) => set({ density: e.currentTarget.value }));
$('[data-pill]').addEventListener('change', (e) => set({ pill: e.currentTarget.checked }));
$('[data-shadows]').addEventListener('change', (e) => set({ shadows: e.currentTarget.checked }));

// Share, shuffle, reset.
$('[data-share]').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    window.toast('Link copied. It opens this theme.', { variant: 'success' });
  } catch {
    window.toast('The browser blocked the clipboard. Copy the address of this page instead.', { variant: 'danger' });
  }
});
const pick = (list) => list[Math.floor(Math.random() * list.length)];
$('[data-shuffle]').addEventListener('click', () =>
  set({
    seed: toHex(`oklch(${0.45 + Math.random() * 0.2} ${0.08 + Math.random() * 0.14} ${Math.random() * 360})`),
    tint: pick([0, 6, 12, 20]),
    font: pick(Object.keys(FONTS)),
    radius: pick(['sharp', 'default', 'round']),
    pill: Math.random() < 0.3,
    shadows: Math.random() < 0.7,
  }),
);
$('[data-reset]').addEventListener('click', () => set(DEFAULTS));
addEventListener('hashchange', () => {
  // The example links inside the preview point to #preview: that is not a theme.
  if (location.hash.includes('=')) set(fromQuery(location.hash.slice(1)));
});

// Preview.
const panes = $('.panes');
function showPreview(value) {
  control('preview').value = value;
  panes.dataset.show = value;
}
control('preview').addEventListener('change', (e) => showPreview(e.currentTarget.value));
// The preview follows the site between light and dark. A choice made here stays until the site changes, and "Both" always stays.
let siteDark;
onThemeChange(() => {
  if (siteDark === isDark()) return;
  siteDark = isDark();
  if (panes.dataset.show !== 'both') showPreview(siteDark ? 'dark' : 'light');
});
panes.addEventListener('click', (e) => {
  if (e.target.closest('a[href="#preview"]')) e.preventDefault();
});

const STATUS = { Paid: 'success', Open: 'info', Overdue: 'danger' };
for (const table of $$('[data-invoices]')) {
  table.columns = [
    { key: 'number', label: 'Invoice', rowHeader: true },
    { key: 'client', label: 'Client', sortable: true },
    {
      key: 'status', label: 'Status', sortable: true,
      render: (row) => Object.assign(document.createElement('baroni-badge'), { variant: STATUS[row.status], textContent: row.status }),
    },
    { key: 'date', label: 'Date', sortable: true },
    { key: 'amount', label: 'Amount', sortable: true, align: 'end', render: (row) => row.amount.toLocaleString('en', { style: 'currency', currency: 'USD' }) },
  ];
  table.rows = [
    { number: 'INV-1042', client: 'Acme Corp', status: 'Paid', date: '2026-12-01', amount: 1200 },
    { number: 'INV-1043', client: 'Globex', status: 'Open', date: '2026-12-04', amount: 860.5 },
    { number: 'INV-1044', client: 'Initech', status: 'Overdue', date: '2026-11-18', amount: 3150 },
  ];
}

render();
