// Small helpers to write documentation pages as HTML strings (no runtime framework).

/** Escapes text for HTML content and attributes. */
export const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

/** Inline code. */
export const code = (s) => `<code>${esc(s)}</code>`;

/** Turns a heading into an anchor id. */
export const slugify = (s) =>
  String(s)
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Minimal HTML syntax highlighter for code samples (tags, attributes, strings, comments). */
export function highlightHtml(src) {
  let out = '';
  const re = /(<!--[\s\S]*?-->)|(<\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?>)/g;
  let last = 0;
  for (const m of src.matchAll(re)) {
    out += esc(src.slice(last, m.index));
    last = m.index + m[0].length;
    if (m[1]) {
      out += `<span class="hl-comment">${esc(m[1])}</span>`;
      continue;
    }
    const attrs = m[4].replace(/([^\s=]+)(\s*=\s*)?("[^"]*"|'[^']*')?/g, (all, name, eq, value) => {
      if (!name) return esc(all);
      let s = `<span class="hl-attr">${esc(name)}</span>`;
      if (eq) s += esc(eq);
      if (value) s += `<span class="hl-string">${esc(value)}</span>`;
      return s;
    });
    out += `<span class="hl-punct">${esc(m[2])}</span><span class="hl-tag">${esc(m[3])}</span>${attrs}<span class="hl-punct">${esc(m[5])}</span>`;
  }
  return out + esc(src.slice(last));
}

/** Minimal highlighter for CSS and JS samples (comments, strings, custom properties). */
export function highlightCode(src) {
  const re = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("[^"\n]*"|'[^'\n]*'|`[^`]*`)|(--[\w-]+)|\b(import|from|export|const|let|new|function|return)\b/g;
  let out = '';
  let last = 0;
  for (const m of src.matchAll(re)) {
    out += esc(src.slice(last, m.index));
    last = m.index + m[0].length;
    const cls = m[1] ? 'hl-comment' : m[2] ? 'hl-string' : m[3] ? 'hl-attr' : 'hl-tag';
    out += `<span class="${cls}">${esc(m[0])}</span>`;
  }
  return out + esc(src.slice(last));
}

/** Removes common indentation and blank edges from a template literal. */
export function dedent(s) {
  const lines = String(s).replace(/^\n+|\s+$/g, '').split('\n');
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  return lines.map((l) => l.slice(indent)).join('\n');
}

/** A code block with a copy button. lang: html | css | js | shell */
export function codeBlock(src, lang = 'html') {
  const body = lang === 'html' ? highlightHtml(src) : lang === 'shell' ? esc(src) : highlightCode(src);
  return `<div class="code-block" data-lang="${lang}">
  <div class="code-block-bar"><span class="code-block-lang">${lang}</span><button class="copy-button" type="button" aria-label="Copy code">Copy</button></div>
  <pre tabindex="0"><code>${body}</code></pre>
</div>`;
}

/**
 * A live example: the HTML runs in the preview (real Baroni components) and the same HTML is shown as code.
 * Options: title, description, layout ('row' | 'stack' | 'grid' | 'center'), code (override the shown code).
 */
export function example({ title, description = '', html, layout = 'row', code: shown, id }) {
  const src = dedent(html);
  const heading = title ? `<h3 id="${id ?? slugify(title)}">${esc(title)}</h3>` : '';
  return `${heading}${description ? `<p>${description}</p>` : ''}
<div class="example">
  <div class="example-preview" data-layout="${layout}">${src}</div>
  ${codeBlock(shown ? dedent(shown) : src, 'html')}
</div>`;
}

/** Section with an h2 that appears in the "On this page" list. */
export const section = (title, body, intro = '') =>
  `<section class="doc-section"><h2 id="${slugify(title)}">${esc(title)}</h2>${intro ? `<p>${intro}</p>` : ''}${body}</section>`;

/** Simple table. head: array of strings; rows: array of arrays of HTML strings. */
export const table = (head, rows, cls = '') => `<div class="table-wrap"><table class="doc-table ${cls}">
<thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c ?? ''}</td>`).join('')}</tr>`).join('\n')}</tbody>
</table></div>`;

/** Callout box. tone: info | warning */
export const note = (body, tone = 'info') => `<div class="callout" data-tone="${tone}"><p>${body}</p></div>`;

/** Do / Don't pair. */
export const doDont = (doText, dontText) => `<div class="do-dont">
  <div class="do"><p class="do-label">Do</p><p>${doText}</p></div>
  <div class="dont"><p class="do-label">Don't</p><p>${dontText}</p></div>
</div>`;
