import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-tree/index.ts';
import '../../packages/components/src/atoms/baroni-tree-item/index.ts';
import '../../packages/components/src/atoms/baroni-badge/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Nested items that expand and collapse, such as folders and files.';
const box = (content) => html`<div style="padding-block:var(--baroni-space-lg);max-inline-size:20rem">${content}</div>`;
const files = (id, attrs = {}) => html`<baroni-tree data-t=${id} label="Project files" selection=${attrs.selection ?? 'none'} value=${attrs.value ?? ''}>
  <baroni-tree-item label="src" icon="folder" expanded>
    <baroni-tree-item label="components" icon="folder">
      <baroni-tree-item label="button.ts" icon="document"></baroni-tree-item>
      <baroni-tree-item label="card.ts" icon="document"></baroni-tree-item>
    </baroni-tree-item>
    <baroni-tree-item label="index.ts" icon="document"></baroni-tree-item>
    <baroni-tree-item label="legacy.ts" icon="document" ?disabled=${attrs.disabled}></baroni-tree-item>
  </baroni-tree-item>
  <baroni-tree-item label="docs" icon="folder">
    <baroni-tree-item label="guide.md" icon="document"></baroni-tree-item>
  </baroni-tree-item>
  <baroni-tree-item label="README.md" icon="document"></baroni-tree-item>
</baroni-tree>`;

export default { title: 'Components/Tree', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { selection: 'single' },
  argTypes: { selection: { control: 'inline-radio', options: ['none', 'single'] } },
  render: (a) => page('Tree', intro, box(files('playground', { selection: a.selection })), 'Components'),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Tree',
      intro,
      html`
        ${section('Default', html`Nest ${code('baroni-tree-item')} elements; items with children get a chevron. Arrow keys move, Right and Left open and close.`, box(files('default')))}
        ${section('Single selection', html`${code('selection="single"')}: Enter, Space or a click select the item; ${code('value')} holds its value.`, box(files('single', { selection: 'single', value: 'index.ts', disabled: true })))}
        ${section(
          'End content',
          html`The ${code('end')} slot shows something at the end of a row, such as a count.`,
          box(html`<baroni-tree data-t="end" label="Mail folders" selection="single" value="Inbox">
            <baroni-tree-item label="Inbox" icon="inbox"><baroni-badge slot="end" size="sm">12</baroni-badge></baroni-tree-item>
            <baroni-tree-item label="Projects" icon="folder" expanded>
              <baroni-tree-item label="Baroni"><baroni-badge slot="end" size="sm">3</baroni-badge></baroni-tree-item>
              <baroni-tree-item label="Archive"></baroni-tree-item>
            </baroni-tree-item>
          </baroni-tree>`),
        )}
      `,
      'Components',
    ),
};
