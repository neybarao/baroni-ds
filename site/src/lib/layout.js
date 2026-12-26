// The page shell: header, sidebar, content, "On this page" and previous/next links.
import { nav, pages } from '../nav.js';
import { esc } from './html.js';

const REPO = 'https://github.com/neybarao/baroni-ds';

// The Baroni mark, from the Baroni Icons site (assets/brand/baroni-logo.svg), drawn in the text color.
export const logo = `<svg class="logo-mark" viewBox="0 0 138 138" aria-hidden="true"><path d="M68.8679 41.9381C73.3624 40.6773 77.1909 40.1298 80.3532 40.2955C83.141 40.4416 85.1354 41.4605 86.3366 43.3522C87.5852 45.2049 87.9723 47.8232 87.4968 51.2066C87.3286 52.4032 86.797 53.4976 85.903 54.4899C85.0149 55.4408 83.951 56.2997 82.7116 57.066C81.4782 57.791 80.1523 58.4281 78.7341 58.9772C77.3572 59.5285 76.0776 59.9809 74.8962 60.3346L71.6921 64.3443C70.2661 66.14 69.1443 67.5565 68.3278 68.5943C67.5115 69.6321 67.0654 70.4193 66.9899 70.9557C66.9204 71.4507 66.9461 71.8679 67.0661 72.2066C67.1861 72.5454 67.5315 72.7713 68.1022 72.8844C68.6315 72.9952 69.4047 73.161 70.4216 73.3805C71.4859 73.5609 72.6223 73.8281 73.8298 74.1822C75.0849 74.4974 76.3472 74.9174 77.6149 75.441C78.8882 75.9234 80.0196 76.5231 81.0085 77.2399C82.0448 77.9176 82.8526 78.7288 83.4323 79.6734C84.0179 80.577 84.2295 81.607 84.0671 82.7623C83.8003 84.66 83.1469 86.3295 82.1061 87.7711C81.071 89.1716 79.7912 90.3728 78.2673 91.3736C76.7434 92.3744 75.0139 93.1986 73.0788 93.8453C71.191 94.453 69.2578 94.9332 67.28 95.2867C65.3023 95.6403 63.3211 95.8694 61.3366 95.9733C59.3994 96.038 57.5986 96.0263 55.9343 95.9391C56.6952 92.6123 57.5204 88.8317 58.4089 84.5973C59.2974 80.3626 60.2591 75.9025 61.2946 71.2184C62.3776 66.4952 63.5403 61.6513 64.7829 56.6871C66.0313 51.6817 67.393 46.7654 68.8679 41.9381Z" fill="currentColor"/><path d="M71.5114 11.359C75.4346 11.0599 79.2601 11 82.9802 11.1949C88.28 11.4727 93.3238 12.2968 98.0671 13.7174L98.0817 13.7203L98.0915 13.7233C102.997 15.1846 107.456 17.3272 111.261 20.2984C115.17 23.2756 118.191 27.0464 120.161 31.565C122.41 36.5602 122.909 42.0341 122.127 47.6002C121.656 50.9466 120.451 54.1265 118.604 57.0387C117.142 59.3447 115.406 61.4615 113.456 63.4C113.715 63.7337 113.969 64.0728 114.213 64.4186C115.899 66.8094 117.069 69.486 117.71 72.3805L117.719 72.4215C117.723 72.4364 117.727 72.4515 117.73 72.4664C118.43 75.6205 118.359 78.8867 117.924 81.983C117.253 86.7533 115.739 91.3477 113.383 95.694L113.365 95.7262L113.358 95.7399L113.352 95.7535C113.35 95.7572 113.348 95.7607 113.346 95.7643C111.15 99.8446 108.375 103.585 105.072 106.973C101.82 110.319 98.1359 113.247 94.0788 115.775C90.1441 118.254 85.9679 120.318 81.5739 121.977L81.5446 121.989L81.5163 121.999C77.155 123.62 72.6474 124.792 68.0143 125.535C63.274 126.345 58.5437 126.629 53.8395 126.382C51.7768 126.274 49.4078 125.946 46.8933 125.501C44.4235 125.063 41.85 124.557 39.1755 123.983C36.5483 123.454 33.9489 122.862 31.3776 122.21C28.8939 121.612 26.7375 121.062 24.9352 120.56L24.7849 120.518L24.6354 120.472C22.9271 119.941 19.3987 118.554 17.3532 114.802L17.2429 114.598L17.1413 114.389C16.0407 112.119 15.6499 109.557 16.0173 106.943L18.0612 97.357C19.9354 89.0312 21.5413 81.9632 22.7663 76.6959C23.9372 71.6451 25.1051 66.6138 26.2702 61.6041C26.2948 61.4982 26.3195 61.3924 26.3444 61.2867C26.3686 61.1845 26.3929 61.0823 26.4167 60.9801C23.5082 60.1562 20.8294 58.2186 19.3659 54.9684L19.1999 54.5983L19.0632 54.2135C18.3235 52.1254 18.1781 49.9631 18.4675 47.9039C18.6835 46.3671 19.1577 44.8021 19.9323 43.2818C21.6045 39.9314 23.3094 36.7617 25.0495 33.7809C26.61 31.1078 28.1845 28.3494 29.7731 25.5055L31.7692 21.9342L35.5222 20.2496C39.39 18.5137 43.3575 17.0451 47.4177 15.8404L47.4929 15.817C47.4995 15.815 47.5067 15.8123 47.5134 15.8102C47.52 15.808 47.5272 15.8063 47.5339 15.8043C51.4944 14.5958 55.461 13.6285 59.4323 12.9078C59.4475 12.905 59.463 12.9021 59.4782 12.899C59.4942 12.8958 59.5111 12.8923 59.527 12.8893C63.511 12.1403 67.4624 11.6335 71.3786 11.3697L71.3923 11.3688L71.4059 11.3668C71.423 11.3657 71.4405 11.3643 71.4577 11.3629C71.4755 11.3614 71.4937 11.3602 71.5114 11.359ZM83.2165 20.3697C79.971 20.1996 76.5893 20.2512 73.072 20.524C69.5605 20.7556 65.9964 21.2128 62.3796 21.8961C58.81 22.5403 55.2291 23.413 51.6374 24.5133C48.0514 25.5723 44.558 26.8643 41.1579 28.3902C39.5337 31.2978 37.921 34.1233 36.32 36.8658C34.7191 39.6082 33.131 42.5591 31.5554 45.7184C31.3841 46.0419 31.2726 46.39 31.2204 46.7613C31.1509 47.2563 31.1905 47.7159 31.3405 48.1393C31.5322 48.5648 31.8993 48.7916 32.4401 48.8199C33.0642 48.8526 33.8932 48.771 34.9265 48.5758C35.9596 48.3806 36.975 48.164 37.9724 47.9254C39.0173 47.6477 39.9318 47.4042 40.7155 47.1959C41.5467 46.9485 42.0462 46.8298 42.2126 46.8385L42.2751 46.8414C41.1505 51.5625 40.0057 56.4282 38.8405 61.4381C37.6754 66.4478 36.5066 71.478 35.3356 76.5289C34.1705 81.5388 33.0346 86.4883 31.9284 91.3766C30.8697 96.2256 29.8612 100.87 28.902 105.308C28.8846 105.432 28.8518 105.514 28.8044 105.553C28.7986 105.595 28.7875 105.677 28.7702 105.8C28.6948 106.337 28.7703 106.84 28.9977 107.309C29.2311 107.737 29.7495 108.076 30.5524 108.326C32.2061 108.787 34.2497 109.309 36.6823 109.893C39.1509 110.521 41.6498 111.089 44.1774 111.595C46.7407 112.145 49.1882 112.628 51.5192 113.041C53.85 113.454 55.7228 113.697 57.1374 113.771C61.007 113.974 64.8962 113.742 68.8044 113.074C72.7484 112.449 76.5343 111.463 80.1608 110.115C83.8347 108.728 87.2817 107.017 90.5017 104.983C93.7632 102.951 96.6433 100.649 99.1423 98.0787C101.689 95.4689 103.786 92.6279 105.433 89.5553C107.128 86.4437 108.219 83.1549 108.706 79.6891C109.025 77.4199 109.003 75.4857 108.641 73.8873C108.285 72.2476 107.635 70.7585 106.691 69.4205C105.747 68.0826 104.545 66.7937 103.085 65.5533C101.672 64.2739 100.068 62.859 98.2741 61.3102C99.8279 60.3941 101.417 59.3766 103.042 58.2565C104.672 57.0949 106.168 55.8424 107.53 54.5006C108.94 53.1197 110.129 51.665 111.098 50.1363C112.068 48.6077 112.672 46.9979 112.91 45.3063C113.461 41.3865 113.065 37.9365 111.723 34.9566C110.429 31.9377 108.417 29.4003 105.688 27.3453C103.006 25.2513 99.7139 23.624 95.8112 22.4635C91.9501 21.3052 87.7519 20.6074 83.2165 20.3697Z" fill-rule="evenodd" clip-rule="evenodd" fill="currentColor"/></svg>`;

/** Inline script in <head>: applies the saved theme and density before first paint. */
export const bootScript = `(function(){try{var d=document.documentElement,t=localStorage.getItem('baroni-docs-theme'),n=localStorage.getItem('baroni-docs-density');if(t&&t!=='system')d.dataset.theme=t;d.dataset.density=n||'default';}catch(e){}})();`;

/** The browser's own background follows the theme until the stylesheets arrive, so dark pages do not flash white. */
export const bootStyle = '<style>html{color-scheme:light dark}html[data-theme="light"]{color-scheme:light}html[data-theme="dark"]{color-scheme:dark}</style>';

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
${bootStyle}
${assets.css.map((c) => `<link rel="stylesheet" href="${base}${c}">`).join('\n')}
<script type="module" src="${base}${assets.js}"></script>
</head>
<body>
<a class="skip-link" href="#content">Skip to content</a>
<header class="site-header">
  <button class="menu-button" type="button" aria-expanded="false" aria-controls="sidebar" aria-label="Open navigation">
    <baroni-icon name="menu"></baroni-icon>
  </button>
  <a class="brand" href="${base}">${logo}<span>Baroni</span><span class="brand-sub">Design System</span></a>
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
