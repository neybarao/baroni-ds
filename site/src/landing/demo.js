// The two ready-made themes, each on a small app of its own. The markup is the same but for the form: iOS puts fields
// in the rows of a list, Material does not.
import { STYLES } from './styles.js';
import { DEFAULTS, themeCss, toQuery, withStyle } from './theme.js';

const FORM = `<baroni-text-field label="Name" placeholder="Reading lamp"></baroni-text-field>
      <baroni-select label="Room" value="living"><option value="living">Living room</option><option value="kitchen">Kitchen</option></baroni-select>
      <baroni-switch label="Turn off at midnight" checked></baroni-switch>`;

const app = (key) => `<div class="phone" data-demo="${key}" data-theme="light" data-density="default" role="group" aria-label="Example app, ${STYLES[key].label} theme" tabindex="0">
  <baroni-app-header sticky>
    <baroni-button slot="actions" type="button" variant="ghost" icon-only icon-start="add" label="Add device"></baroni-button>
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
    <baroni-card data-list heading="Lights" heading-level="4">
      <baroni-switch label="Ceiling" checked></baroni-switch>
      <baroni-switch label="Floor lamp"></baroni-switch>
      <baroni-slider label="Brightness" min="0" max="100" value="60" show-value></baroni-slider>
      <baroni-progress label="Energy used today" value="42" show-value></baroni-progress>
    </baroni-card>
    <baroni-card${key === 'ios-glass' ? ' data-list' : ''} heading="New device" heading-level="4">
      ${key === 'ios-glass' ? FORM : `<div class="stack">${FORM}</div>`}
      <baroni-button slot="footer" type="button">Add</baroni-button>
      <baroni-button slot="footer" type="button" variant="ghost">Cancel</baroni-button>
    </baroni-card>
  </div>
  <baroni-app-header data-tab-bar nav-label="Example app, ${STYLES[key].label}">
    <a href="#themes" aria-current="page"><baroni-icon name="home" variant="filled"></baroni-icon>Home</a>
    <a href="#themes"><baroni-icon name="grid"></baroni-icon>Rooms</a>
    <a href="#themes"><baroni-icon name="clock"></baroni-icon>Routines</a>
    <a href="#themes"><baroni-icon name="settings"></baroni-icon>Settings</a>
  </baroni-app-header>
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
        <baroni-button class="ink" icon-start="download" href="${base}themes/${s.file}.css" download="${s.file}.css">Download theme<span class="sr-only">: ${s.label}</span></baroni-button>
        <baroni-button class="soft" variant="secondary" href="${base}playground/#${toQuery(withStyle(DEFAULTS, key))}">Customize it first<span class="sr-only">: ${s.label}</span></baroni-button>
      </div>
    </article>`,
    )
    .join('\n    ');
