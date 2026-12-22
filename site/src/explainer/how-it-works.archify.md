# How does the Baroni Design System work? {#baroni-ds}

Baroni is **one repository that holds every visual decision and turns it into components ready for any website**. You change a decision in one place, tests check it, and the code, the docs and Figma follow.

- Visual decisions (color, spacing, type) live in files called tokens.[](source:agents)
- Components only read tokens; none has a hardcoded color or size.[](source:conventions)
- Figma follows the code, never the other way around.[](source:figmaguide)
- Tests stop anything that breaks the rules before the packages are published.[](source:ci)

@answer scope="Snapshot of the repository on 2026-12-22. Counts were taken from the commit shown in the sources."
@meta locale=en style=product
@source agents title="AGENTS.md: project rules" path=AGENTS.md lines=15:37
@source conventions title="Component conventions test" path=packages/components/test/conventions.test.js lines=113:155
@source figmaguide title="Figma guidelines" path=docs/guidelines/figma.md lines=5:13
@source ci title="Automated checks (CI)" path=.github/workflows/ci.yml lines=20:30
@source docsflow title="Docs site workflow" path=.github/workflows/docs.yml lines=7:55
@source release title="Release workflow" path=.github/workflows/release.yml lines=5:41
@source seed title="Brand color" path=packages/tokens/baroni.config.json lines=3:7
@source palette title="Palette generator" path=packages/tokens/scripts/generate-palette.js lines=19:25
@source buttontokens title="Button tokens" path=packages/tokens/src/component/button.json lines=80:88
@source semantic title="Semantic tokens, light theme" path=packages/tokens/src/semantic/color.light.json lines=96:105
@source buttoncode title="Button code" path=packages/components/src/atoms/baroni-button/button.ts lines=80:94
@source build title="Token build script" path=packages/tokens/scripts/build.js lines=1:19
@source commandmenu title="Command menu code" path=packages/components/src/organisms/baroni-command-menu/command-menu.ts lines=1:7
@source modal title="Modal code" path=packages/components/src/organisms/baroni-modal/modal.ts lines=1:6
@source tokensdoc title="Token modes" path=docs/tokens.md lines=33:37

## What are the main parts? {#parts}

@architecture id=system-map title="Map of the Baroni Design System"
| role database | Where decisions are made |
| role backend | What the code produces |
| role frontend | Where it shows up |
| role external | Separate project |
| tokens | Tokens | database | source:agents |
| css | CSS variables | backend | source:build |
| icons | Baroni Icons | external |
| components | Components | backend | source:agents |
| figma | Figma | frontend | source:figmaguide |
| site | Docs site | frontend | source:docsflow |
| product | Your site or app | frontend | source:release |
| tokens > css | become |
| tokens > figma | sync |
| css > components | style | emphasis |
| icons > components | icon font | dashed |
| components > site | live examples |
| components > product | install | emphasis |

@steps id=parts-steps
| p-tokens | Tokens | Decisions with a name, such as `space.md`. This is the only place to change a color or a size. | system-map | tokens |
| p-css | CSS variables | A build script turns the tokens into a format the browser understands. | system-map | css |
| p-components | Components | Ready-made parts, such as `<baroni-button>`. They work with any web framework. | system-map | components |
| p-figma | Figma | Receives the same tokens through sync scripts. A person or an agent has to run them. | system-map | figma |
| p-site | Docs site | Shows how to use each part, for people and for AI agents. | system-map | site |

## How does the brand color reach a button? {#color}

The color passes through three levels of tokens. Each level only points to another one, so a change at the start spreads on its own.

@workflow id=color-path title="From the brand color to a purple button"
| role database | Your choice |
| role backend | Token |
| role frontend | Result on screen |
| brand | Color #6855d7 | database | source:seed |
| primitive | Primitive: brand 600 | backend | source:palette |
| semantic-token | Semantic: brand default | backend | source:semantic |
| component-token | Component: button background | backend | source:buttontokens |
| button | Purple button | frontend | source:buttoncode |
| brand > primitive | |
| primitive > semantic-token | |
| semantic-token > component-token | |
| component-token > button | |

| Level | Question it answers | Real name |
| --- | --- | --- |
| Primitive (133) | Which values exist? | `color.brand.600` |
| Semantic (162) | What is it for? | `color.brand.default` |
| Component (799) | Where is it used? | `button.primary.background.default` |

@callout level=note title="How to change the whole brand"
| Change the color in `baroni.config.json` and run `npm run palette`. This builds the full scale, from 50 to 950. |
| Then run `npm test`. It tells you if any text became hard to read with the new color. |

## How do the parts fit together? {#composition}

There are 65 components in three sizes: 35 atoms, 22 molecules and 8 organisms. The command menu is a good example, because it uses all three.

@architecture id=command-menu title="What the command menu is made of"
| role frontend | Organism |
| role backend | Molecule |
| role database | Atom |
| menu | Command menu | frontend | source:commandmenu |
| dialog | Modal | frontend | source:modal |
| group | Command group | backend | source:commandmenu |
| item | Command item | database | source:commandmenu |
| icon | Icon | database | source:commandmenu |
| close-button | Button | database | source:modal |
| menu > dialog | |
| menu > group | |
| menu > icon | |
| dialog > close-button | |
| group > item | |

| Size | What it is | Examples |
| --- | --- | --- |
| Atom (35) | The smallest useful part | Button, icon, text field |
| Molecule (22) | Atoms that work together | Card, tabs, date picker |
| Organism (8) | A whole part of the screen | Modal, table, side navigation |

## What can you customize? {#customize}

| What changes | How | Effect |
| --- | --- | --- |
| Theme | `data-theme="dark"` | Light or dark. Without it, the page follows the operating system. |
| Density | `data-density="compact"` | A medium button is 32, 40 or 48 px high. |
| Brand | Change the color in the config file | Every shade is recalculated. |
| Content | Slots | You place your own content inside the component. |

You can set the theme and density for the whole page or for one section of it.[](source:tokensdoc)

## What happens when something changes? {#change}

@workflow id=change-path title="From a change to your product"
| role external | Done by a person or an agent |
| role security | Automatic check |
| role frontend | Published |
| role backend | Back to fix |
| lane make | Change |
| lane check | Check |
| lane ship | Ship |
| push | Push to GitHub | external | make |
| fix | Fix the code | backend | make |
| tests | Tests pass? | security | check | source:ci |
| version | Tag a version | external | ship |
| package | Private package | frontend | ship | source:release |
| push > tests | |
| tests > fix | no |
| tests > version | yes | emphasis |
| version > package | |

@steps id=change-steps
| c-tests | Tests pass? | More than 600 fast tests, plus tests in Chromium, Firefox and WebKit, the engine Safari uses. They check sizes, contrast and keyboard use. | change-path | tests |
| c-version | Tag a version | A tag such as `v0.1.0` starts the release. An ordinary push publishes no package. | change-path | version |
| c-package | Private package | It goes to GitHub Packages. Only people with an access token can install it. | change-path | package |

@callout level=note title="The docs site takes another path"
| It is rebuilt on every push to `main` and does not wait for the test results.[](source:docsflow) |

## Which words are worth knowing? {#glossary}

| Word | In plain English |
| --- | --- |
| Token | A visual decision with a name, changed in one place. |
| Web Component | A piece of interface that works on any site, with or without a framework. |
| Shadow DOM | A boundary that keeps the page's styles from breaking the component. |
| Slot | An opening where you place your own content inside a component. |
| Storybook | An internal showcase to view and test each component alone. |
| CI | The service that runs the tests on every push to GitHub. |
| WCAG AA | The accessibility standard the project follows, including minimum text contrast. |
