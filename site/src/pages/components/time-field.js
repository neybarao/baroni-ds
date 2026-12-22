import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-time-field';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Default',
  example({ html: `<baroni-time-field label="Start time" name="start" help-text="Your local time"></baroni-time-field>` }),
  'The field uses the browser\'s own time input. People type the hours and minutes or use the arrow keys, and Chrome, Edge and Safari add a picker button. Whether it shows 12- or 24-hour time depends on the person\'s language and device, but <code>value</code> is always 24-hour <code>HH:MM</code>, so your form and server get one format.',
)}
${section(
  'Range and step',
  example({ html: `<baroni-time-field label="Appointment" min="08:00" max="18:00" step="900" value="09:15" help-text="Between 8:00 and 18:00, every 15 minutes"></baroni-time-field>` }),
  '<code>min</code> and <code>max</code> set the earliest and latest time; <code>step</code> is in seconds (900 = 15 minutes). Values outside are invalid when the form is checked. Say the rule in <code>help-text</code>, because the browser does not show it.',
)}
${section(
  'Seconds',
  example({ html: `<baroni-time-field label="Lap time" step="1" value="00:01:30"></baroni-time-field>` }),
  'With <code>step</code> under 60 the field shows seconds and the value is <code>HH:MM:SS</code>.',
)}
${section(
  'States',
  example({
    layout: 'column',
    html: `<baroni-time-field label="Pickup" required></baroni-time-field>
<baroni-time-field label="Delivery" value="22:00" error-text="We deliver until 20:00."></baroni-time-field>
<baroni-time-field label="Opens at" value="08:00" readonly></baroni-time-field>
<baroni-time-field label="Closes at" value="18:00" disabled></baroni-time-field>`,
  }),
  'Required, error, read-only and disabled work as in the text field.',
)}
${section(
  'Best practices',
  doDont(
    'Use it for a time of day (an opening time, a meeting). Pair it with a date picker when you need both, and store the time zone separately if it matters.',
    'Use it for durations (use a number field with a unit), or rebuild the 12/24-hour choice yourself: the browser follows the person\'s settings.',
  ),
)}
${referenceSections(tag)}
`;
