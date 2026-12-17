// The page shell: header, sidebar, content, "On this page" and previous/next links.
import { nav, pages } from '../nav.js';
import { esc } from './html.js';

const REPO = 'https://github.com/neybarao/baroni-ds';

const logo = `<svg class="logo-mark" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor"/><path d="M8 7h5.2a3 3 0 0 1 .6 5.9A3.1 3.1 0 0 1 13.5 19H8z M10.5 9.2v2.7h2.4a1.35 1.35 0 0 0 0-2.7z M10.5 14v2.8h2.8a1.4 1.4 0 0 0 0-2.8z" fill="var(--baroni-color-background-canvas)" fill-rule="evenodd"/></svg>`;

/** Inline script in <head>: applies the saved theme and density before first paint. */
const bootScript = `(function(){try{var d=document.documentElement,t=localStorage.getItem('baroni-docs-theme'),n=localStorage.getItem('baroni-docs-density');if(t&&t!=='system')d.dataset.theme=t;d.dataset.density=n||'default';}catch(e){}})();`;

export function layout({ page, body, toc, assets, base }) {
  const href = (slug) => `${base}${slug}/`;
  const index = pages.findIndex((p) => p.slug === page.slug);
  const prev = pages[index - 1];
  const next = pages[index + 1];
  const sidebar = nav
    .map(
      (g) => `<div class="nav-group">
  <p class="nav-group-title">${esc(g.title)}</p>
  <ul>${g.items
    .map((i) => `<li><a href="${href(i.slug)}"${i.slug === page.slug ? ' aria-current="page"' : ''}>${esc(i.title)}</a></li>`)
    .join('')}</ul>
</div>`,
    )
    .join('\n');
  const tocHtml = toc.length
    ? `<nav class="toc" aria-label="On this page"><p class="toc-title">On this page</p><ul>${toc.map((h) => `<li><a href="#${h.id}">${h.text}</a></li>`).join('')}</ul></nav>`
    : '';
  const title = page.slug === 'introduction' ? 'Baroni Design System' : `${page.title} | Baroni Design System`;
  return `<!doctype html>
<html lang="en" data-density="default">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(page.description)}">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<script>${bootScript}</script>
${assets.css.map((c) => `<link rel="stylesheet" href="${base}${c}">`).join('\n')}
<script type="module" src="${base}${assets.js}"></script>
</head>
<body>
<a class="skip-link" href="#content">Skip to content</a>
<header class="site-header">
  <button class="menu-button" type="button" aria-expanded="false" aria-controls="sidebar" aria-label="Open navigation">
    <baroni-icon name="menu"></baroni-icon>
  </button>
  <a class="brand" href="${href('introduction')}">${logo}<span>Baroni</span><span class="brand-sub">Design System</span></a>
  <div class="header-tools">
    <label class="search">
      <baroni-icon name="search" size="sm"></baroni-icon>
      <span class="sr-only">Search pages</span>
      <input type="search" id="search" placeholder="Search" autocomplete="off" aria-controls="sidebar">
      <kbd>/</kbd>
    </label>
    <div class="segmented" role="group" aria-label="Density">
      <button type="button" data-density-choice="compact" title="Compact density">S</button>
      <button type="button" data-density-choice="default" title="Default density">M</button>
      <button type="button" data-density-choice="comfortable" title="Comfortable density">L</button>
    </div>
    <div class="segmented" role="group" aria-label="Theme">
      <button type="button" data-theme-choice="light" title="Light theme"><baroni-icon name="sun" size="xs" label="Light"></baroni-icon></button>
      <button type="button" data-theme-choice="system" title="Follow the system"><baroni-icon name="monitor" size="xs" label="System"></baroni-icon></button>
      <button type="button" data-theme-choice="dark" title="Dark theme"><baroni-icon name="dark-mode" size="xs" label="Dark"></baroni-icon></button>
    </div>
    <a class="icon-link" href="${REPO}" aria-label="GitHub repository"><baroni-icon name="github" size="sm"></baroni-icon></a>
  </div>
</header>
<div class="shell">
  <nav class="sidebar" id="sidebar" aria-label="Documentation">${sidebar}<p class="nav-empty" hidden>No pages found.</p></nav>
  <main class="content" id="content">
    <article class="doc">
      <header class="doc-header">
        <p class="eyebrow">${esc(page.group)}</p>
        <h1>${esc(page.title)}</h1>
        <p class="lead">${page.description}</p>
        ${page.meta ?? ''}
      </header>
      ${body}
      <footer class="doc-footer">
        <div class="pager">
          ${prev ? `<a class="pager-link" href="${href(prev.slug)}"><span class="muted">Previous</span><span>${esc(prev.title)}</span></a>` : '<span></span>'}
          ${next ? `<a class="pager-link next" href="${href(next.slug)}"><span class="muted">Next</span><span>${esc(next.title)}</span></a>` : ''}
        </div>
        <p class="muted"><a href="${REPO}/blob/main/site/src/pages/${page.slug}.js">Edit this page on GitHub</a></p>
      </footer>
    </article>
    ${tocHtml}
  </main>
</div>
</body>
</html>
`;
}
