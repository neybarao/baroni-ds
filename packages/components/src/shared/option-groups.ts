import { css, html, type TemplateResult } from 'lit';

/**
 * Group label of a light-DOM `<option>`: the `label` of its `<optgroup>`, or '' outside a group.
 * Options in a disabled `<optgroup>` count as disabled (see {@link optionDisabled}).
 */
export function optionGroup(o: HTMLOptionElement): string {
  const g = o.parentElement;
  return g instanceof HTMLOptGroupElement ? g.label.replace(/\s+/g, ' ').trim() : '';
}

/** Disabled itself or through a disabled `<optgroup>`, as in a native select. */
export function optionDisabled(o: HTMLOptionElement): boolean {
  const g = o.parentElement;
  return o.disabled || (g instanceof HTMLOptGroupElement && g.disabled);
}

/**
 * Renders a flat list of options, wrapping runs of options of the same group in
 * `role="group"` named by a visible label (the APG "listbox with grouped options" pattern).
 * Indexes passed to `renderOption` stay those of the flat list, so keyboard code is unchanged.
 */
export function renderGrouped<T extends { group: string }>(
  list: T[],
  idPrefix: string,
  renderOption: (o: T, i: number) => TemplateResult,
): TemplateResult[] {
  const out: TemplateResult[] = [];
  let i = 0;
  while (i < list.length) {
    const group = list[i].group;
    const start = i;
    while (i < list.length && list[i].group === group) i++;
    const items = list.slice(start, i).map((o, k) => renderOption(o, start + k));
    if (!group) {
      out.push(html`${items}`);
      continue;
    }
    const id = `${idPrefix}-group-${start}`;
    out.push(
      html`<div part="group" role="group" aria-labelledby=${id}>
        <div part="group-label" id=${id} role="presentation">${group}</div>
        ${items}
      </div>`,
    );
  }
  return out;
}

/** Styles for the group label inside a combobox listbox. */
export const optionGroupStyles = css`
  [part='group-label'] {
    padding-block: var(--baroni-combobox-group-label-padding-block) var(--baroni-menu-padding);
    padding-inline: var(--baroni-menu-item-padding-inline);
    color: var(--baroni-combobox-text-group);
    font-size: var(--baroni-combobox-group-label-font-size);
    line-height: var(--baroni-combobox-group-label-line-height);
    font-weight: var(--baroni-combobox-group-label-font-weight);
    cursor: default;
    user-select: none;
  }
  [part='group']:first-child [part='group-label'] {
    padding-block-start: var(--baroni-menu-padding);
  }
`;
