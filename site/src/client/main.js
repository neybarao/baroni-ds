// Client bundle for every docs page: fonts, tokens, the real Baroni components and small page behaviors.
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@neybarao/baroni-tokens/tokens.css';
import '../../../packages/components/src/motion/motion.css';
import { animate, revealOnScroll, toast } from '../../../packages/components/src/index.ts';
import './site.css';

// The toast page's examples call toast() from inline handlers. Apps import it from the package instead.
window.toast = toast;

const root = document.documentElement;
const store = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* private mode */
    }
  },
};

// Theme: light, dark or follow the OS (no data-theme).
export const currentTheme = () => store.get('baroni-docs-theme') ?? root.dataset.theme ?? 'system';
export function applyTheme(choice) {
  if (choice !== (root.dataset.theme ?? 'system')) withoutTransitions();
  if (choice === 'system') delete root.dataset.theme;
  else root.dataset.theme = choice;
  store.set('baroni-docs-theme', choice);
  document.querySelectorAll('[data-theme-choice]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeChoice === choice)));
  syncExplainer(choice);
  document.dispatchEvent(new Event('site-theme'));
}
/** Colors change at once in the next frame. Otherwise the parts with a transition lag behind the rest of the page, and light and dark mix. */
export function withoutTransitions() {
  root.dataset.switching = '';
  requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.switching));
}
// The embedded explainer (How it works) has its own theme buttons: press the matching one.
function syncExplainer(choice) {
  const doc = document.querySelector('.explainer-frame')?.contentDocument;
  doc?.querySelector(`[data-theme-choice="${choice === 'system' ? 'auto' : choice}"]`)?.click();
}
document.querySelector('.explainer-frame')?.addEventListener('load', () => syncExplainer(store.get('baroni-docs-theme') ?? 'system'));
// Density: compact, default or comfortable, for the whole page.
function applyDensity(choice) {
  root.dataset.density = choice;
  store.set('baroni-docs-density', choice);
  document.querySelectorAll('[data-density-choice]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.densityChoice === choice)));
}
function applySaved() {
  applyTheme(currentTheme());
  // The landing page has its own density control, which does not change the reader's choice for the docs.
  if (!document.body.classList.contains('landing')) applyDensity(store.get('baroni-docs-density') ?? 'default');
}
applySaved();
// The choice may change while this page is not running: the browser keeps pages in memory for Back and Forward (bfcache)
// and brings them back as they were, and another tab may be open.
addEventListener('pageshow', (e) => e.persisted && applySaved());
addEventListener('storage', (e) => e.key?.startsWith('baroni-docs-') && applySaved());
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-theme-choice]');
  if (t) applyTheme(t.dataset.themeChoice);
  const d = e.target.closest('[data-density-choice]');
  if (d) applyDensity(d.dataset.densityChoice);
});

// Copy buttons on code blocks.
document.addEventListener('click', async (e) => {
  const button = e.target.closest('.copy-button:not([data-download])');
  if (!button) return;
  const text = button.closest('.code-block').querySelector('pre').innerText;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied';
  } catch {
    button.textContent = 'Press Ctrl+C';
  }
  setTimeout(() => (button.textContent = 'Copy'), 1500);
});

// Mobile navigation.
const menu = document.querySelector('.menu-button');
const sidebar = document.getElementById('sidebar');
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  sidebar.classList.toggle('open', open);
});

// Search: filters the sidebar links; Enter opens the first match; "/" focuses the box.
const search = document.getElementById('search');
search?.addEventListener('input', () => {
  const q = search.value.trim().toLowerCase();
  let shown = 0;
  sidebar.querySelectorAll('.nav-group').forEach((g) => {
    let groupShown = 0;
    g.querySelectorAll('li').forEach((li) => {
      const match = !q || li.textContent.toLowerCase().includes(q) || g.querySelector('.nav-group-title').textContent.toLowerCase().includes(q);
      li.hidden = !match;
      if (match) groupShown++;
    });
    g.hidden = groupShown === 0;
    shown += groupShown;
  });
  sidebar.querySelector('.nav-empty').hidden = shown > 0;
  if (q && window.innerWidth < 1024) {
    sidebar.classList.add('open');
    menu?.setAttribute('aria-expanded', 'true');
  }
});
search?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const first = sidebar.querySelector('li:not([hidden]) a');
    if (first) location.href = first.href;
  }
  if (e.key === 'Escape') {
    search.value = '';
    search.dispatchEvent(new Event('input'));
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !e.target.closest('input, textarea, select, [contenteditable], baroni-text-field, baroni-textarea')) {
    e.preventDefault();
    search?.focus();
  }
});

// "On this page": highlights the section in view.
const tocLinks = [...document.querySelectorAll('.toc a')];
if (tocLinks.length && 'IntersectionObserver' in window) {
  const map = new Map(tocLinks.map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        tocLinks.forEach((a) => a.removeAttribute('aria-current'));
        map.get(entry.target.id)?.setAttribute('aria-current', 'location');
      }
    },
    { rootMargin: '0px 0px -70% 0px' },
  );
  map.forEach((_, id) => {
    const h = document.getElementById(id);
    if (h) io.observe(h);
  });
}

// Generic filter: <input data-filter="key"> hides [data-filter-item="key"] elements whose data-name does not match.
document.querySelectorAll('input[data-filter]').forEach((input) => {
  const key = input.dataset.filter;
  const items = [...document.querySelectorAll(`[data-filter-item="${key}"]`)];
  const count = document.querySelector(`[data-filter-count="${key}"]`);
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    let n = 0;
    for (const item of items) {
      const match = !q || item.dataset.name.includes(q);
      item.hidden = !match;
      if (match) n++;
    }
    if (count) count.textContent = `${n} icons`;
  });
});

// Icon grid: clicking an icon copies its tag.
document.addEventListener('click', async (e) => {
  const tile = e.target.closest('[data-copy]');
  if (!tile) return;
  try {
    await navigator.clipboard.writeText(tile.dataset.copy);
    const status = document.querySelector('[data-copy-status]');
    if (status) status.textContent = `Copied ${tile.dataset.copy}`;
  } catch {
    /* clipboard not allowed */
  }
});

// Ready-made animations: play on click, reveal on scroll.
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-animate-play]');
  if (b) {
    const target = b.closest('.animate-demo').querySelector('.animate-box');
    const name = b.dataset.animatePlay;
    await animate(target, name);
    // An exit leaves the box hidden: bring it back.
    if (name.endsWith('-out') && target.dataset.animate === name) setTimeout(() => target.dataset.animate === name && animate(target, 'fade'), 500);
  }
  const list = e.target.closest('[data-animate-replay]')?.closest('.example, .animate-stage')?.querySelector('[data-animate-children]');
  if (list) {
    const name = list.dataset.animateChildren;
    list.dataset.animateChildren = 'none';
    void list.offsetWidth;
    list.dataset.animateChildren = name;
  }
});
revealOnScroll();

// Motion demos: replay on click.
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-motion-play]');
  if (!b) return;
  const stage = b.closest('.motion-demo');
  stage.classList.remove('play');
  void stage.offsetWidth;
  stage.classList.add('play');
});
