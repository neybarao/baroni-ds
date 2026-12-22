import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-tabs/index.ts';
import '../../packages/components/src/atoms/baroni-tab/index.ts';
import '../../packages/components/src/atoms/baroni-tab-panel/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Switches between panels of related content in the same place, one at a time.';
const box = (content) => html`<div style="padding-block:var(--baroni-space-lg);max-inline-size:40rem">${content}</div>`;
const p = (text) => html`<p style="margin:0;color:var(--baroni-color-text-secondary)">${text}</p>`;
const settings = (attrs = {}) => html`<baroni-tabs label="Settings" data-tabs=${attrs.id ?? 'default'} activation=${attrs.activation ?? 'auto'} value=${attrs.value ?? ''} variant=${attrs.variant ?? 'underline'} orientation=${attrs.orientation ?? 'horizontal'}>
  <baroni-tab panel="general">General</baroni-tab>
  <baroni-tab panel="notifications">Notifications</baroni-tab>
  <baroni-tab panel="billing">Billing</baroni-tab>
  <baroni-tab panel="security" disabled>Security</baroni-tab>
  <baroni-tab panel="team">Team</baroni-tab>
  <baroni-tab-panel name="general">${p('Name, language and time zone.')}</baroni-tab-panel>
  <baroni-tab-panel name="notifications">${p('Choose which emails you get.')}</baroni-tab-panel>
  <baroni-tab-panel name="billing">${p('Plan, invoices and payment method.')}</baroni-tab-panel>
  <baroni-tab-panel name="security">${p('Password and two-step sign-in.')}</baroni-tab-panel>
  <baroni-tab-panel name="team">${p('People who can see this workspace.')}</baroni-tab-panel>
</baroni-tabs>`;

export default { title: 'Components/Tabs', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { activation: 'auto', variant: 'underline', orientation: 'horizontal' },
  argTypes: {
    activation: { control: 'select', options: ['auto', 'manual'] },
    variant: { control: 'inline-radio', options: ['underline', 'pill'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  render: (a) => page('Tabs', intro, box(settings({ activation: a.activation, variant: a.variant, orientation: a.orientation })), 'Components'),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Tabs overview',
      intro,
      html`
        ${section(
          'Default',
          html`Give each ${code('baroni-tab')} a ${code('panel')} and each ${code('baroni-tab-panel')} the same ${code('name')}. The first tab that is not disabled is selected; set ${code('value')} to pick another.`,
          box(settings()),
        )}
        ${section(
          'Icons',
          html`Add ${code('icon')} to a tab. Keep labels short; the icon never replaces the label.`,
          box(html`<baroni-tabs label="Account" data-tabs="icons" value="profile">
            <baroni-tab panel="profile" icon="profile">Profile</baroni-tab>
            <baroni-tab panel="alerts" icon="bell">Alerts</baroni-tab>
            <baroni-tab panel="payment" icon="credit-card">Payment</baroni-tab>
            <baroni-tab-panel name="profile">${p('Your photo and name.')}</baroni-tab-panel>
            <baroni-tab-panel name="alerts">${p('Push and email alerts.')}</baroni-tab-panel>
            <baroni-tab-panel name="payment">${p('Cards and billing address.')}</baroni-tab-panel>
          </baroni-tabs>`),
        )}
        ${section(
          'Pill',
          html`${code('variant="pill"')} draws the selected tab as a tinted pill with a border, without the divider. Use it for compact toolbars and filters.`,
          box(settings({ id: 'pill', variant: 'pill' })),
        )}
        ${section(
          'Vertical',
          html`${code('orientation="vertical"')} puts the list in a column beside the panels, for settings pages. ArrowUp and ArrowDown move between tabs.`,
          html`${box(settings({ id: 'vertical', orientation: 'vertical', value: 'notifications' }))}${box(settings({ id: 'vertical-pill', orientation: 'vertical', variant: 'pill' }))}`,
        )}
        ${section(
          'Manual activation',
          html`With ${code('activation="manual"')}, arrow keys only move focus and Enter or Space selects. Use it when showing a panel is slow.`,
          box(settings({ id: 'manual', activation: 'manual' })),
        )}
        ${section(
          'Many tabs',
          'When the tabs do not fit, the list scrolls sideways and the focused tab scrolls into view.',
          html`<div style="padding-block:var(--baroni-space-lg);max-inline-size:18rem">${settings({ id: 'narrow' })}</div>`,
        )}
      `,
      'Components',
    ),
};
