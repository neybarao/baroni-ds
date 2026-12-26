import { STYLES } from '../landing/styles.js';
import { section, codeBlock, note, table } from '../lib/html.js';

export const description = 'Two optional themes, iOS Liquid Glass and Android. Download one file to add a theme, remove it to go back.';

const styles = Object.values(STYLES);

export const body = () => `
${note('These themes are optional. The system does not include or load them: you download the one you want. They are inspired by iOS and Android, and Baroni is not affiliated with Apple or Google.')}
${section(
  'Download',
  `<p>Each theme is one CSS file, with light and dark. It changes tokens and a few CSS parts, so the components and your code stay the same. The <code>design.md</code> has its colors and rules, for people and AI agents.</p>
${table(
  ['Theme', 'Follows', 'CSS', 'Rules'],
  styles.map((s) => [s.label, s.basis, `<a href="../themes/${s.file}.css" download>${s.file}.css</a>`, `<a href="../themes/${s.file}.design.md" download>${s.file}.design.md</a>`]),
)}
<p>To see both on a small app, go to the <a href="../#themes">home page</a>. To change the color, font, grays or density first, open the <a href="../playground/">playground</a>, pick the style and export your own file.</p>`,
)}
${section(
  'Add a theme',
  `<p>You need the tokens and components in your project first: see <a href="../installation/">Installation</a>. Then put the file in your project and load it <strong>after</strong> <code>tokens.css</code>. Load one theme at a time.</p>
${codeBlock(`import '@neybarao/baroni-tokens/tokens.css';
import './ios-liquid-glass.css';`, 'js')}
<p>In plain HTML:</p>
${codeBlock(`<link rel="stylesheet" href="/css/tokens.css">
<link rel="stylesheet" href="/css/ios-liquid-glass.css">`)}
<p>Then load the font of the theme. Both are free (SIL Open Font License). The iOS theme uses Inter only on devices that are not from Apple:</p>
${codeBlock(`import '@fontsource-variable/inter'; // iOS Liquid Glass
import '@fontsource-variable/google-sans-flex'; // Android`, 'js')}`,
)}
${section(
  'Turn it off or switch',
  `<p>To go back to the default look, remove the file. Nothing else changes.</p>
<p>To let people switch while the page is open, load each theme in a <code>&lt;link&gt;</code> that starts <code>disabled</code>, and turn on the one you want:</p>
${codeBlock(`<link rel="stylesheet" href="/css/tokens.css">
<link rel="stylesheet" href="/css/ios-liquid-glass.css" data-look="ios" disabled>
<link rel="stylesheet" href="/css/android.css" data-look="android" disabled>`)}
${codeBlock(`// 'ios', 'android' or 'default'
function setLook(name) {
  for (const link of document.querySelectorAll('link[data-look]')) {
    link.disabled = link.dataset.look !== name;
  }
}`, 'js')}
<p>Light and dark still follow the operating system or <code>data-theme</code>: see <a href="../theming/">Theming</a>.</p>`,
)}
${section(
  'Phone layouts',
  `<p>Two attributes give native layouts. They work only while one of these themes is loaded.</p>
<ul>
  <li><strong>Lists.</strong> Add <code>data-list</code> to a <code>&lt;baroni-card&gt;</code>. Its children (switches, sliders, progress, and on iOS also text fields and selects) become the rows of a native list, with the control at the end of the row.</li>
  <li><strong>Tab bar.</strong> Add <code>data-tab-bar</code> to a <code>&lt;baroni-app-header&gt;</code> placed last in the page. Its links, each with an icon and a short label, become the bottom bar of a phone app.</li>
</ul>
${codeBlock(`<baroni-card data-list heading="Lights">
  <baroni-switch label="Ceiling" checked></baroni-switch>
  <baroni-switch label="Floor lamp"></baroni-switch>
</baroni-card>

<baroni-app-header data-tab-bar nav-label="Main">
  <a href="/" aria-current="page"><baroni-icon name="home" variant="filled"></baroni-icon>Home</a>
  <a href="/rooms"><baroni-icon name="grid"></baroni-icon>Rooms</a>
</baroni-app-header>`)}`,
)}
${section(
  'Good to know',
  `<ul>
  <li><strong>Fonts.</strong> Apple's font shows only on Apple devices, because its license does not allow it on websites. Other devices get Inter. The Android theme uses Google Sans Flex.</li>
  <li><strong>Glass.</strong> It blurs, tints and catches light at the edge. It does not bend what is behind it like the native one: browsers have no common way to do that.</li>
  <li><strong>Contrast.</strong> Text meets WCAG AA, on glass too. As on the native system, the iOS theme draws fields without a border, the off switch in light gray and the on switch in Apple's green, below the 3:1 the default theme keeps for control edges. They get a stronger edge when a person asks for more contrast in the system settings.</li>
</ul>`,
)}
`;
