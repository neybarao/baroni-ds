// The two ready-made themes, each on a small app of its own. The markup is the same: only the CSS around it changes.
import { STYLES } from './styles.js';
import { DEFAULTS, themeCss, toQuery, withStyle } from './theme.js';

const app = (key) => `<div class="phone" data-demo="${key}" data-theme="light" data-density="default" role="group" aria-label="Example app, ${STYLES[key].label} theme" tabindex="0">
  <baroni-app-header sticky nav-label="Example app, ${STYLES[key].label}">
    <a href="#themes" aria-current="page">Home</a>
    <a href="#themes">Rooms</a>
    <baroni-dropdown-menu slot="actions" placement="bottom-end">
      <baroni-button slot="trigger" type="button" variant="ghost" icon-only icon-start="more-horizontal" label="More"></baroni-button>
      <baroni-menu-item icon="edit">Rename</baroni-menu-item>
      <baroni-menu-item icon="share">Share</baroni-menu-item>
      <baroni-menu-item icon="delete" variant="danger">Remove</baroni-menu-item>
    </baroni-dropdown-menu>
  </baroni-app-header>
  <div class="phone-body">
    <div class="phone-cover">
      <h4>Living room</h4>
      <div><baroni-button type="button">Turn all on</baroni-button><baroni-button type="button" variant="secondary">Edit</baroni-button></div>
    </div>
    <baroni-segmented-control label="Scene" value="day" full-width>
      <baroni-segment value="day">Day</baroni-segment><baroni-segment value="evening">Evening</baroni-segment><baroni-segment value="night">Night</baroni-segment>
    </baroni-segmented-control>
    <baroni-card heading="Lights" heading-level="4">
      <div class="stack">
        <baroni-switch label="Ceiling" checked></baroni-switch>
        <baroni-switch label="Floor lamp"></baroni-switch>
        <baroni-slider label="Brightness" min="0" max="100" value="60" show-value></baroni-slider>
        <baroni-progress label="Energy used today" value="42" show-value></baroni-progress>
      </div>
    </baroni-card>
    <baroni-card heading="New device" heading-level="4">
      <div class="stack">
        <baroni-text-field label="Name" placeholder="Reading lamp"></baroni-text-field>
        <baroni-select label="Room" value="living"><option value="living">Living room</option><option value="kitchen">Kitchen</option></baroni-select>
        <baroni-checkbox label="Turn off at midnight" checked></baroni-checkbox>
      </div>
      <baroni-button slot="footer" type="button">Add</baroni-button>
      <baroni-button slot="footer" type="button" variant="ghost">Cancel</baroni-button>
    </baroni-card>
  </div>
</div>`;

export const themesCss = () => Object.keys(STYLES).map((key) => themeCss(withStyle(DEFAULTS, key), undefined, `[data-demo="${key}"]`)).join('\n');

export const themeCards = (base) =>
  Object.entries(STYLES)
    .map(
      ([key, s]) => `<article class="cell theme-card">
      ${app(key)}
      <h3>${s.label}</h3>
      <p>${s.summary}</p>
      <div class="actions">
        <baroni-button class="ink" href="${base}playground/#${toQuery(withStyle(DEFAULTS, key))}">Open in the playground<span class="sr-only">: ${s.label}</span></baroni-button>
        <a href="${base}themes/${s.file}.css" download>${s.file}.css</a>
        <a href="${base}themes/${s.file}.design.md" download>${s.file}.design.md</a>
      </div>
    </article>`,
    )
    .join('\n    ');
