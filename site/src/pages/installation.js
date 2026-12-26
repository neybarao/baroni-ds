import { section, codeBlock, note } from '../lib/html.js';

export const description = 'Add the tokens and components to a web project, in plain HTML or any framework.';

export const body = () => `
${section(
  'Packages',
  `<p>The system ships as two packages:</p>
<ul>
  <li><code>@neybarao/baroni-tokens</code>: CSS custom properties, the token manifest and the DTCG source.</li>
  <li><code>@neybarao/baroni-components</code>: the Web Components, built with Lit.</li>
</ul>
${note('The packages will be published to GitHub Packages with the first release. Until then, build them from the repository with <code>npm run build</code>.', 'warning')}`,
)}
${section(
  'Install',
  `<p>GitHub Packages needs a token with the <code>read:packages</code> scope. Add this to the project's <code>.npmrc</code>:</p>
${codeBlock(`@neybarao:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=\${GITHUB_TOKEN}`, 'shell')}
<p>Then install both packages:</p>
${codeBlock('npm install @neybarao/baroni-tokens @neybarao/baroni-components', 'shell')}`,
)}
${section(
  'Load the tokens',
  `<p>Import the CSS once, at the root of the app. Every token becomes a CSS variable prefixed with <code>--baroni-</code>.</p>
${codeBlock(`import '@neybarao/baroni-tokens/tokens.css';`, 'js')}
<p>The default typefaces are Geist and Geist Mono (SIL Open Font License). Load them with Fontsource or your own <code>@font-face</code>:</p>
${codeBlock(`import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';`, 'js')}
<p>Optional: for an iOS or Android look, download a <a href="../themes/">ready-made theme</a> and load it after the tokens.</p>`,
)}
${section(
  'Use components',
  `<p>Import everything, or only the components you use (smaller bundles):</p>
${codeBlock(`// Everything
import '@neybarao/baroni-components';

// Or one by one
import '@neybarao/baroni-components/button';
import '@neybarao/baroni-components/text-field';`, 'js')}
<p>Then write them like any HTML element:</p>
${codeBlock(`<form>
  <baroni-text-field label="Email" name="email" type="email" required></baroni-text-field>
  <baroni-button>Subscribe</baroni-button>
</form>`)}
<p>Form fields are form-associated: they submit, reset and validate inside a native <code>&lt;form&gt;</code> with no extra code.</p>`,
)}
${section(
  'Frameworks',
  `<p>Web Components work in every modern framework. Pass strings and booleans as attributes and listen to native events.</p>
${codeBlock(`// React 19
export function Save() {
  return <baroni-button variant="primary" onClick={() => save()}>Save</baroni-button>;
}`, 'js')}
<p>Browser support: the last two versions of modern browsers. OKLCH colors have no fallback.</p>`,
)}
`;
