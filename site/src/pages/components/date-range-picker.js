import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-date-range-picker';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Basics',
  example({
    html: `
<baroni-date-range-picker label="Stay" name="stay" start="2026-12-22" end="2026-12-27" help-text="Format: mm/dd/yyyy"></baroni-date-range-picker>`,
  }),
  'Two inputs in one field, named "Start date" and "End date". People type each date in the page language, or open the calendar and click the start and then the end (in either order). <code>start</code> and <code>end</code> are ISO dates; the form gets both as two entries with the same <code>name</code>.',
)}
${section(
  'Limits and messages',
  example({
    html: `
<baroni-date-range-picker label="Campaign" min="2026-12-05" max="2026-12-28" help-text="Between December 5 and December 28."></baroni-date-range-picker>`,
  }),
  'Days outside <code>min</code> and <code>max</code> are disabled in the calendar. Typed text that is not a date, a date outside the limits, or an end before the start stays in the field with a message and blocks the form.',
)}
${section(
  'Range in the calendar',
  example({
    html: `
<baroni-calendar selection="range" range-start="2026-12-08" range-end="2026-12-12"></baroni-calendar>`,
  }),
  '<code>baroni-calendar</code> has the same range mode on its own: <code>selection="range"</code>, with <code>range-start</code> and <code>range-end</code>.',
)}
${section(
  'Best practices',
  doDont(
    'Use one range field for dates that belong together, such as check-in and check-out, so the calendar shows the whole stay.',
    'Use two separate date pickers for a range: people cannot see the span and can pick an end before the start.',
  ),
)}
${referenceSections([tag])}
`;
