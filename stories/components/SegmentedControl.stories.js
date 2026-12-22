import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-segmented-control/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A single choice among a few options shown side by side, for settings and views that change right away.';

export default { title: 'Components/Segmented control', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { size: 'md', fullWidth: false, disabled: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (a) =>
    page(
      'Segmented control',
      intro,
      html`<div class="bf-card">
        <baroni-segmented-control label="Period" size=${a.size} ?full-width=${a.fullWidth} ?disabled=${a.disabled}>
          <baroni-segment value="day">Day</baroni-segment>
          <baroni-segment value="week">Week</baroni-segment>
          <baroni-segment value="month">Month</baroni-segment>
        </baroni-segmented-control>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Segmented control overview',
      intro,
      html`
        ${section(
          'Text and icons',
          html`Arrow keys move and select; the selected segment is the only tab stop.`,
          html`<div style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-lg);align-items:center">
            <baroni-segmented-control data-case="period" label="Period" value="week">
              <baroni-segment value="day">Day</baroni-segment>
              <baroni-segment value="week">Week</baroni-segment>
              <baroni-segment value="month" disabled>Month</baroni-segment>
              <baroni-segment value="year">Year</baroni-segment>
            </baroni-segmented-control>
            <baroni-segmented-control data-case="view" label="View">
              <baroni-segment value="list" icon="list" label="List"></baroni-segment>
              <baroni-segment value="grid" icon="grid" label="Grid"></baroni-segment>
            </baroni-segmented-control>
          </div>`,
        )}
        ${section(
          'Sizes',
          html`${code('sm')}, ${code('md')} and ${code('lg')} match the button heights.`,
          html`<div style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-lg);align-items:center">
            ${['sm', 'md', 'lg'].map(
              (s) => html`<baroni-segmented-control data-size=${s} label=${`Size ${s}`} size=${s}>
                <baroni-segment value="a">One</baroni-segment><baroni-segment value="b">Two</baroni-segment>
              </baroni-segmented-control>`,
            )}
          </div>`,
        )}
        ${section(
          'In a form',
          html`Form-associated: submits ${code('name=value')} and restores the initial value on reset.`,
          html`<form data-form style="display:flex;gap:var(--baroni-space-sm);align-items:center">
            <baroni-segmented-control label="Theme" name="theme" value="light" full-width style="inline-size:20rem">
              <baroni-segment value="light">Light</baroni-segment>
              <baroni-segment value="dark">Dark</baroni-segment>
              <baroni-segment value="system">System</baroni-segment>
            </baroni-segmented-control>
            <button type="reset">Reset</button>
          </form>`,
        )}
        ${section(
          'Disabled',
          '',
          html`<baroni-segmented-control data-case="disabled" label="Disabled" disabled>
            <baroni-segment value="a">One</baroni-segment><baroni-segment value="b">Two</baroni-segment>
          </baroni-segmented-control>`,
        )}
      `,
      'Components',
    ),
};
