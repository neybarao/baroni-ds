import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-multi-select/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Pick several options from a list that filters as you type. Chosen options become removable tags.';

const skills = (selected = []) =>
  ['Accessibility', 'Copywriting', 'Design systems', 'Illustration', 'Motion', 'Prototyping', 'Research', 'Typography'].map(
    (s) => html`<option value=${s.toLowerCase().replace(/ /g, '-')} ?selected=${selected.includes(s)}>${s}</option>`,
  );

export default { title: 'Components/Multi-select', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Skills', placeholder: 'Search skills', size: 'md', required: false, disabled: false, helpText: '', errorText: '' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (a) =>
    page(
      'Multi-select',
      intro,
      html`<div class="bf-card" style="max-inline-size:24rem;min-block-size:24rem">
        <baroni-multi-select label=${a.label} placeholder=${a.placeholder} size=${a.size} ?required=${a.required} ?disabled=${a.disabled} help-text=${a.helpText} error-text=${a.errorText}>
          ${skills(['Design systems'])}
        </baroni-multi-select>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Multi-select overview',
      intro,
      html`
        ${section(
          'Basics',
          html`Options marked ${code('selected')} start chosen. The list stays open so several can be picked; Backspace removes the last tag.`,
          html`<div style="display:grid;gap:var(--baroni-space-lg);max-inline-size:24rem">
            <baroni-multi-select data-case="skills" label="Skills" placeholder="Search skills" help-text="Pick up to five.">
              ${skills(['Design systems', 'Research'])}
            </baroni-multi-select>
            <baroni-multi-select data-case="empty" label="Topics" placeholder="Search topics">${skills()}</baroni-multi-select>
            <baroni-multi-select data-case="groups" label="Tools" placeholder="Search tools">
              <optgroup label="Design"><option selected>Figma</option><option>Penpot</option></optgroup>
              <optgroup label="Code"><option>VS Code</option><option>Zed</option></optgroup>
            </baroni-multi-select>
          </div>`,
        )}
        ${section(
          'States',
          '',
          html`<div style="display:grid;gap:var(--baroni-space-lg);max-inline-size:24rem">
            <baroni-multi-select data-case="disabled" label="Disabled" disabled>${skills(['Motion'])}</baroni-multi-select>
            <baroni-multi-select data-case="error" label="Reviewers" error-text="Choose at least one reviewer.">${skills()}</baroni-multi-select>
          </div>`,
        )}
        ${section(
          'In a form',
          html`Each chosen value is one entry with the same ${code('name')}; reset brings back the ${code('selected')} options.`,
          html`<form data-form style="display:grid;gap:var(--baroni-space-sm);max-inline-size:24rem;padding-block-end:20rem">
            <baroni-multi-select label="Tags" name="tags" required>${skills(['Typography'])}</baroni-multi-select>
            <div><button type="reset">Reset</button></div>
          </form>`,
        )}
      `,
      'Components',
    ),
};
