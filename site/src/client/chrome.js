// Behavior shared by the landing page and the playground: site theme, header and small-screen navigation.
// main.js loads the fonts, tokens and components.
import { applyTheme, currentTheme } from './main.js';

const prefersDark = matchMedia('(prefers-color-scheme: dark)');
const listeners = [];

export const siteTheme = currentTheme; // 'light' | 'dark' | 'system'
export const isDark = () => (currentTheme() === 'system' ? prefersDark.matches : currentTheme() === 'dark');
export const setSiteTheme = applyTheme;
/** Runs now and after every change of the site theme, by the visitor or the operating system. */
export function onThemeChange(fn) {
  listeners.push(fn);
  fn();
}

const toggle = document.querySelector('[data-theme-toggle]');
function sync() {
  toggle.setAttribute('icon-start', isDark() ? 'sun' : 'dark-mode');
  listeners.forEach((fn) => fn());
}
toggle.addEventListener('click', () => setSiteTheme(isDark() ? 'light' : 'dark'));
prefersDark.addEventListener('change', sync);
document.addEventListener('site-theme', sync);
sync();

const header = document.querySelector('.top');
const drawer = document.querySelector('#top-drawer');
header.addEventListener('baroni-menu-toggle', (e) => (e.detail.expanded ? drawer.show() : drawer.hide()));
drawer.addEventListener('baroni-hide', () => (header.menuExpanded = false));
drawer.addEventListener('click', (e) => {
  if (e.target.closest('baroni-side-nav-item')) drawer.hide();
});
