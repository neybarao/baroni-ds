import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-breadcrumb';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag), 'Importing <code>breadcrumb</code> also registers <code>&lt;baroni-breadcrumb-item&gt;</code>.')}
${section(
  'Default',
  example({
    html: `
<baroni-breadcrumb>
  <baroni-breadcrumb-item href="#">Home</baroni-breadcrumb-item>
  <baroni-breadcrumb-item href="#">Projects</baroni-breadcrumb-item>
  <baroni-breadcrumb-item href="#">Design systems</baroni-breadcrumb-item>
  <baroni-breadcrumb-item>Baroni</baroni-breadcrumb-item>
</baroni-breadcrumb>`,
  }),
  'List the pages from the top level to the current page. The last item is marked as the current page (<code>aria-current="page"</code>); give the others an <code>href</code>.',
)}
${section(
  'Icon',
  example({
    html: `
<baroni-breadcrumb>
  <baroni-breadcrumb-item href="#" icon="home">Home</baroni-breadcrumb-item>
  <baroni-breadcrumb-item href="#">Settings</baroni-breadcrumb-item>
  <baroni-breadcrumb-item>Billing</baroni-breadcrumb-item>
</baroni-breadcrumb>`,
  }),
  'Use <code>icon</code> on the first item if it helps; keep the label so screen readers can read it.',
)}
${section(
  'Collapsed',
  example({
    html: `
<baroni-breadcrumb max-items="4">
  <baroni-breadcrumb-item href="#" icon="home">Home</baroni-breadcrumb-item>
  <baroni-breadcrumb-item href="#">Workspace</baroni-breadcrumb-item>
  <baroni-breadcrumb-item href="#">Projects</baroni-breadcrumb-item>
  <baroni-breadcrumb-item href="#">Design systems</baroni-breadcrumb-item>
  <baroni-breadcrumb-item href="#">Components</baroni-breadcrumb-item>
  <baroni-breadcrumb-item>Breadcrumb</baroni-breadcrumb-item>
</baroni-breadcrumb>`,
  }),
  'With <code>max-items</code>, a longer trail shows the first item, a menu button with the hidden pages and the last <code>max-items - 1</code> items, so deep pages stay on one line. Every hidden page is a link in the menu. Translate the button name with <code>more-label</code>.',
)}
${section(
  'Best practices',
  doDont(
    'Use a breadcrumb on pages that sit two or more levels deep, below the header and above the page title.',
    'Use a breadcrumb for the steps of a flow or as the only navigation. Use a stepper or the main navigation instead.',
  ),
)}
${referenceSections([tag, 'baroni-breadcrumb-item'])}
`;
