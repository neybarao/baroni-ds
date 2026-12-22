import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-calendar/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'One month as a grid of days to pick a date from. Used inside the date picker; can also stand alone.';

export default { title: 'Components/Calendar', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { value: '2026-12-22', min: '', max: '', firstDay: '' },
  render: (a) =>
    page(
      'Calendar',
      intro,
      html`<div class="bf-card" style="display:inline-block">
        <baroni-calendar value=${a.value} min=${a.min} max=${a.max} first-day=${a.firstDay}></baroni-calendar>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Calendar overview',
      intro,
      html`
        ${section(
          'Basics',
          html`Arrow keys move by day and week, Page Up and Page Down change month. ${code('min')} and ${code('max')} dim the days outside the range.`,
          html`<div style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-xl);align-items:start">
            <baroni-calendar data-case="basic" value="2026-12-22" first-day="0"></baroni-calendar>
            <baroni-calendar data-case="range" value="2026-12-10" min="2026-12-05" max="2026-12-20" first-day="1"></baroni-calendar>
          </div>`,
        )}
        ${section(
          'Several months',
          html`${code('months')} shows up to three months side by side; they wrap when there is no room. The arrow keys cross from one month to the next, and the month buttons move all of them.`,
          html`<div>
            <baroni-calendar data-case="two" months="2" value="2026-12-30" first-day="0"></baroni-calendar>
          </div>`,
        )}
        ${section(
          'Language',
          html`Month and day names follow the page language; ${code('first-day')} sets the first column.`,
          html`<div lang="pt-BR"><baroni-calendar data-case="ptbr" value="2026-02-14" first-day="0" prev-label="Mês anterior" next-label="Próximo mês"></baroni-calendar></div>`,
        )}
      `,
      'Components',
    ),
};
