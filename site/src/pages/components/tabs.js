import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-tabs';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag), 'Importing <code>tabs</code> also registers <code>&lt;baroni-tab&gt;</code> and <code>&lt;baroni-tab-panel&gt;</code>.')}
${section(
  'Default',
  example({
    html: `
<baroni-tabs label="Settings">
  <baroni-tab panel="general">General</baroni-tab>
  <baroni-tab panel="notifications">Notifications</baroni-tab>
  <baroni-tab panel="billing">Billing</baroni-tab>
  <baroni-tab-panel name="general">Name, language and time zone.</baroni-tab-panel>
  <baroni-tab-panel name="notifications">Choose which emails you get.</baroni-tab-panel>
  <baroni-tab-panel name="billing">Plan, invoices and payment method.</baroni-tab-panel>
</baroni-tabs>`,
  }),
  'Give each <code>baroni-tab</code> a <code>panel</code> and each <code>baroni-tab-panel</code> the same <code>name</code>. The first tab that is not disabled is selected; set <code>value</code> to pick another. Listen to <code>baroni-change</code> to know when the user switches.',
)}
${section(
  'Icons and disabled tabs',
  example({
    html: `
<baroni-tabs label="Account" value="alerts">
  <baroni-tab panel="profile" icon="profile">Profile</baroni-tab>
  <baroni-tab panel="alerts" icon="bell">Alerts</baroni-tab>
  <baroni-tab panel="payment" icon="credit-card" disabled>Payment</baroni-tab>
  <baroni-tab-panel name="profile">Your photo and name.</baroni-tab-panel>
  <baroni-tab-panel name="alerts">Push and email alerts.</baroni-tab-panel>
  <baroni-tab-panel name="payment">Cards and billing address.</baroni-tab-panel>
</baroni-tabs>`,
  }),
  'Disabled tabs are skipped by the arrow keys. Keep labels short: one or two words.',
)}
${section(
  'Pill',
  example({
    html: `
<baroni-tabs label="Period" variant="pill" value="week">
  <baroni-tab panel="day">Day</baroni-tab>
  <baroni-tab panel="week">Week</baroni-tab>
  <baroni-tab panel="month">Month</baroni-tab>
  <baroni-tab-panel name="day">Today's activity.</baroni-tab-panel>
  <baroni-tab-panel name="week">This week's activity.</baroni-tab-panel>
  <baroni-tab-panel name="month">This month's activity.</baroni-tab-panel>
</baroni-tabs>`,
  }),
  '<code>variant="pill"</code> drops the divider and draws the selected tab as a tinted pill with a border, so selection never depends on color alone. Use it for compact toolbars and filters above a list or chart.',
)}
${section(
  'Vertical',
  example({
    html: `
<baroni-tabs label="Settings" orientation="vertical">
  <baroni-tab panel="general">General</baroni-tab>
  <baroni-tab panel="notifications">Notifications</baroni-tab>
  <baroni-tab panel="billing">Billing</baroni-tab>
  <baroni-tab-panel name="general">Name, language and time zone.</baroni-tab-panel>
  <baroni-tab-panel name="notifications">Choose which emails you get.</baroni-tab-panel>
  <baroni-tab-panel name="billing">Plan, invoices and payment method.</baroni-tab-panel>
</baroni-tabs>`,
  }),
  '<code>orientation="vertical"</code> puts the list in a column beside the panels, for settings pages with many sections. ArrowUp and ArrowDown move between tabs. It combines with <code>variant="pill"</code>. On narrow screens switch back to horizontal.',
)}
${section(
  'Keyboard',
  '<p>Tab reaches the selected tab, then its panel. ArrowLeft and ArrowRight move between tabs (mirrored in right-to-left pages) and wrap; Home and End go to the first and last tab. By default the focused tab is selected at once; with <code>activation="manual"</code> the user presses Enter or Space, which is better when showing a panel is slow.</p>',
)}
${section(
  'Best practices',
  doDont(
    'Use tabs to switch between views of the same subject, such as the sections of a settings page.',
    'Use tabs for steps the user must go through in order, or to navigate between pages. Use a stepper or links instead.',
  ),
)}
${referenceSections([tag, 'baroni-tab', 'baroni-tab-panel'])}
`;
