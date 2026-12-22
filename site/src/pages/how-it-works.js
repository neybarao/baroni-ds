import { section } from '../lib/html.js';
import { components, tokens } from '../lib/data.js';

export const description =
  'An interactive tour of the system: how tokens become components, how the brand color reaches a button and how a change is released.';

export const body = () => `
${section(
  'In short',
  `<p>One repository holds every visual decision and turns it into components. The ${tokens.length} tokens store the decisions, the ${Object.keys(components).length} components read them, and Figma follows the code. Tests check the rules before the packages are published.</p>`,
)}
${section(
  'Interactive tour',
  `<p>Select <strong>Open interactive view</strong> on a diagram to zoom, follow a path or search.</p>
<p><a href="explainer.html">Open the tour as a full page</a></p>
<iframe class="explainer-frame" src="explainer.html" title="How the Baroni Design System works: interactive tour" loading="lazy"></iframe>`,
)}
`;
