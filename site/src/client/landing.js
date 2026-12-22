// Behavior of the landing page. main.js loads the fonts, tokens, components and the shared theme code.
import { applyTheme, currentTheme } from './main.js';
import { wcagContrast } from 'culori';
import { DEFAULT_SEED, paletteFor, themeCss } from '../landing/theme.js';
import './landing.css';

const root = document.documentElement;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

// The visitor's theme: a <style> after the system's own CSS, exactly what "Copy theme CSS" gives.
const state = { seed: DEFAULT_SEED, radius: 'default' };
const sheet = document.head.appendChild(document.createElement('style'));

function measure() {
  const styles = getComputedStyle(root);
  for (const row of $$('[data-pair]')) {
    const [fg, bg] = row.dataset.pair.split(',').map((n) => styles.getPropertyValue(`--baroni-${n}`).trim());
    const ratio = Math.floor(wcagContrast(fg, bg) * 100) / 100;
    row.querySelector('[data-ratio]').textContent = `${ratio.toFixed(2)}:1`;
    row.dataset.pass = String(ratio >= Number(row.dataset.min));
  }
}

function update() {
  const palette = paletteFor(state.seed);
  sheet.textContent = themeCss(state, palette);
  $$('[data-seed]').forEach((i) => (i.checked = i.value === state.seed));
  $$('[data-seed-custom]').forEach((i) => {
    i.value = state.seed;
    i.closest('.seed').toggleAttribute('data-active', !$$('[data-seed]').some((s) => s.checked));
  });
  const { l, c, h } = palette.brand[600];
  $$('[data-brand-value]').forEach((n) => (n.textContent = `oklch(${l} ${c} ${h})`));
  $('[data-seed-note]').textContent = palette.exact
    ? `${state.seed} is in the scale as is, and text on it passes AA.`
    : `${state.seed} sets the hue. Its lightness was adjusted so text stays readable (AA).`;
  measure();
}

$$('[data-seed]').forEach((i) => i.addEventListener('change', () => { state.seed = i.value; update(); }));
$$('[data-seed-custom]').forEach((i) => i.addEventListener('input', () => { state.seed = i.value; update(); }));

// Corners, density and theme.
const control = (key) => $(`[data-control="${key}"]`);
control('radius').addEventListener('change', (e) => { state.radius = e.currentTarget.value; update(); });
control('density').addEventListener('change', (e) => { root.dataset.density = e.currentTarget.value; });
control('theme').addEventListener('change', (e) => setTheme(e.currentTarget.value));

const prefersDark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (currentTheme() === 'system' ? prefersDark.matches : currentTheme() === 'dark');
function setTheme(choice) {
  applyTheme(choice);
  syncTheme();
}
function syncTheme() {
  control('theme').value = currentTheme();
  $('[data-theme-toggle]').setAttribute('icon-start', isDark() ? 'sun' : 'dark-mode');
  measure();
}
$('[data-theme-toggle]').addEventListener('click', () => setTheme(isDark() ? 'light' : 'dark'));
prefersDark.addEventListener('change', syncTheme);

$('[data-reset]').addEventListener('click', () => {
  Object.assign(state, { seed: DEFAULT_SEED, radius: 'default' });
  control('radius').value = 'default';
  control('density').value = 'default';
  root.dataset.density = 'default';
  setTheme('system');
  update();
});
$('[data-copy-theme]').addEventListener('click', async () => {
  const css = themeCss(state);
  if (!css) {
    window.toast('This is the default theme. Change the color or the corners first.');
    return;
  }
  try {
    await navigator.clipboard.writeText(css);
    window.toast('Theme CSS copied. Load it after tokens.css.', { variant: 'success' });
  } catch {
    window.toast('The browser blocked the clipboard.', { variant: 'danger' });
  }
});

// Section navigation on small screens.
const header = $('.top');
const drawer = $('#top-drawer');
header.addEventListener('baroni-menu-toggle', (e) => (e.detail.expanded ? drawer.show() : drawer.hide()));
drawer.addEventListener('baroni-hide', () => (header.menuExpanded = false));
drawer.addEventListener('click', (e) => {
  if (e.target.closest('baroni-side-nav-item')) drawer.hide();
});

// Example app.
const usd = (n) => n.toLocaleString('en', { style: 'currency', currency: 'USD' });
const STATUS = { Paid: 'success', Open: 'info', Overdue: 'danger' };
const table = $('#app-table');
table.columns = [
  { key: 'number', label: 'Invoice', rowHeader: true },
  { key: 'client', label: 'Client', sortable: true },
  {
    key: 'status', label: 'Status', sortable: true,
    render: (row) => {
      const badge = document.createElement('baroni-badge');
      badge.variant = STATUS[row.status];
      badge.textContent = row.status;
      return badge;
    },
  },
  { key: 'date', label: 'Date', sortable: true },
  { key: 'amount', label: 'Amount', sortable: true, align: 'end', render: (row) => usd(row.amount) },
];
table.rows = [
  { number: 'INV-1042', client: 'Acme Corp', status: 'Paid', date: '2026-12-01', amount: 1200 },
  { number: 'INV-1043', client: 'Globex', status: 'Open', date: '2026-12-04', amount: 860.5 },
  { number: 'INV-1044', client: 'Initech', status: 'Overdue', date: '2026-11-18', amount: 3150 },
  { number: 'INV-1045', client: 'Umbrella', status: 'Paid', date: '2026-12-09', amount: 95 },
];
let next = 1046;
$('[data-new-invoice]').addEventListener('click', () => {
  const number = `INV-${next++}`;
  table.rows = [...table.rows, { number, client: 'New client', status: 'Open', date: '2026-12-22', amount: 0 }].slice(-6);
  window.toast(`${number} created`, { variant: 'success' });
});

// Component showcase.
const grid = $('#show-grid');
const cities = ['Lisbon', 'São Paulo', 'Nairobi', 'Osaka', 'Oslo', 'Montreal', 'Hanoi'];
const states = ['In transit', 'Delivered', 'Waiting'];
grid.columns = [
  { key: 'id', label: 'Shipment', rowHeader: true },
  { key: 'city', label: 'Destination', sortable: true, editable: true },
  { key: 'state', label: 'Status', sortable: true },
  { key: 'weight', label: 'Weight (kg)', sortable: true, align: 'end', editable: true, editor: 'number' },
];
grid.rows = Array.from({ length: 5000 }, (_, i) => ({
  id: `SH-${String(i + 1).padStart(5, '0')}`,
  city: cities[(i * 3) % cities.length],
  state: states[(i * 5) % states.length],
  weight: ((i * 7919) % 900) + 12,
}));
// A range in the month the calendar opens on (the current one).
const month = new Date().toLocaleDateString('en-CA').slice(0, 8);
Object.assign($('#show-calendar'), { rangeStart: `${month}08`, rangeEnd: `${month}17` });
$('[data-open-command]').addEventListener('click', () => ($('#site-commands').open = true));

// Right-to-left demo. The stepper is vertical where its labels do not fit side by side.
const narrow = matchMedia('(max-width: 40rem)');
const fitStepper = () => ($('#rtl-stepper').orientation = narrow.matches ? 'vertical' : 'horizontal');
narrow.addEventListener('change', fitStepper);
fitStepper();
$('[data-rtl-switch]').addEventListener('change', (e) => {
  $('[data-rtl-stage]').dir = e.currentTarget.checked ? 'rtl' : 'ltr';
});

update();
syncTheme();
