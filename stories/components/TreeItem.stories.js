import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-tree/index.ts';
import '../../packages/components/src/atoms/baroni-tree-item/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'One item of a tree. Each state is shown here inside a small tree.';

export default { title: 'Components/Tree item', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Tree item',
      intro,
      html`${section(
        'States',
        html`Collapsed and expanded parents, a ${code('selected')} item, a ${code('disabled')} item and nesting levels.`,
        html`<div style="padding-block:var(--baroni-space-lg);max-inline-size:16rem">
          <baroni-tree label="Item states" selection="single">
            <baroni-tree-item data-k="collapsed" label="Collapsed" icon="folder"><baroni-tree-item label="Hidden child"></baroni-tree-item></baroni-tree-item>
            <baroni-tree-item data-k="expanded" label="Expanded" icon="folder" expanded>
              <baroni-tree-item data-k="selected" label="Selected" selected></baroni-tree-item>
              <baroni-tree-item data-k="disabled" label="Disabled" disabled></baroni-tree-item>
            </baroni-tree-item>
            <baroni-tree-item data-k="leaf" label="A very long label that does not fit in the row"></baroni-tree-item>
          </baroni-tree>
        </div>`,
      )}`,
      'Components',
    ),
};
