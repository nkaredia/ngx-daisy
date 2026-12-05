# Browser smoke tests

Run `yarn build` and serve `dist/showcase/browser` with SPA fallback. For the Safari and Firefox compatibility checks, start at `/buttons?ngsw-bypass=1` on a local origin. Run each case against the full interactive playground.

## Input masking regression suite

Run the cross-browser suite against the current showcase build.

```sh
yarn test:masking-browser
yarn test:masking-browser firefox
```

The first command runs Chrome, Firefox, and native Safari. Pass browser names to select particular browsers. The command builds the library and showcase and serves the production output on a fresh loopback port. An unavailable driver, a failed session, or a failed check makes the command fail.

- Install a ChromeDriver that matches Chrome and make it available on `PATH` or set `CHROMEDRIVER`. Use `CHROME_BINARY` for a custom browser location. [ChromeDriver version selection](https://developer.chrome.com/docs/chromedriver/downloads/version-selection)
- Put geckodriver on `PATH` or set `GECKODRIVER`. Use `FIREFOX_BINARY` for a custom browser location. [Mozilla geckodriver](https://firefox-source-docs.mozilla.org/testing/geckodriver/)
- On macOS, enable **Allow remote automation** in **Safari → Develop → Developer Settings**. The suite uses `safaridriver` from `PATH` or `SAFARIDRIVER`. Safari opens an automation window. [Apple WebDriver setup](https://developer.apple.com/documentation/safari-developer-tools/macos-enabling-webdriver)

Chrome and Firefox run headlessly by default. Set `MASK_HEADLESS=0` to watch them. The suite runs browsers sequentially and replaces the clipboard contents with test text to exercise native copy and paste. It covers IPv4 typing, caret and selection, valid and rejected paste, Undo after rejected edits, dynamic patterns, textarea predicates, and Angular Forms writes and resets in raw and typed modes. The regular unit suite also covers Reactive Forms, `ngModel`, and composition events.

Chrome and Firefox exercise Undo with the platform keyboard shortcut. Safari WebDriver does not invoke Undo through that shortcut, even on a plain input. The Safari test invokes the browser's Undo command and checks the resulting input and Angular model values.

All four checks passed on December 3, 2026 in Chrome 158.0.8127.108, Firefox 161.0, and Safari 26.5 on macOS.

## Autocomplete

On December 3, 2026, the production `/autocompletes` page passed in Chrome 158.0.8127.108, Firefox 161.0, and Safari 26.5 on macOS. In the isolated destination playground, typing `port` showed the three matching cities, skipped disabled Portland during navigation, and committed the active option on Enter or click. Escape kept the typed query and focus, Tab dismissed the list, and a nonmatching query collapsed the popup and displayed the status message. The Signal Forms example accepted a suggestion and cleared on reset.

In Chrome, all 35 shipped presets passed at 1440 and 320 CSS pixels. The open popup matched the input width after resizing, stayed within the preview, and used each theme's base surface and text tokens.

The projected option template passed the same browser and theme checks. In the destination playground, each suggestion displayed its city and region, the highlight followed the active option, and clicking the nested region text committed the city. The Signal Forms example continued to render plain suggestions and clear on reset.

## Searchable Select

On December 3, 2026, the production `/searchable-selects` playground passed in Chrome 158.0.8127.108, Firefox 161.0, and Safari 26.5 on macOS. Typing a workspace label kept the stored ID intact. Arrow Down skipped the disabled workspace, Enter and pointer selection wrote the new ID, and reselecting the current option kept its ID. Escape cleared an unmatched draft, and Tab restored the committed label. The inline Signal Forms example showed its HTML source and cleared the selection on reset.

In Chrome, the isolated popup matched the input width, stayed in the preview viewport, and used the inherited surface and text tokens for all 35 presets at 1440 and 320 CSS pixels. The Autocomplete playground and its Signal Forms example also passed after the popup code was shared, including the same 35-preset layout check.

## Stepper

On December 3, 2026, the production `/steppers` playground passed in Chrome 158.0.8127.108, Firefox 161.0, and Safari 26.5 on macOS. Arrow Right moved focus to the next step header. Enter and Next respected validation, Back retained entered values, and Create displayed the completion status. The example source opened in the playground.

In Chrome, all 35 shipped presets passed at 1440 and 320 CSS pixels. The step indicators inherited the selected theme, and the headers and form fit within the preview at both widths.

## macOS Safari

First pass on November 29, 2026 against `e493903`. Safari 26.5 (`21624.2.5.11.4`) on macOS 26.5.1. The narrow check used Safari Responsive Design Mode at 375 × 812 CSS pixels.

| Route              | Check                                                                                  | Result                                                                                                                                                   |
| ------------------ | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/buttons`         | Change **disabled** in the properties panel. Open **Show code**, then press **Reset**. | The button inside the iframe became disabled. The code panel showed the example packages and source. Reset restored the enabled button in a fresh frame. |
| `/dropdowns`       | Open **Project actions**, then select **Copy share link**.                             | The menu opened inside the iframe, its unavailable item was disabled, and selection closed the menu and displayed “Share link copied.”                   |
| `/modals`          | Open **Create project**, cancel, then reopen and create.                               | The iframe dialog closed on both actions and displayed “Dialog dismissed” and “Project created,” respectively.                                           |
| `/form-fields`     | Enter `safari-smoke` as the project name.                                              | The preview displayed `studio.example/safari-smoke` and retained the field hint.                                                                         |
| `/selects`         | Select **Research lab** from the native **Destination workspace** menu.                | Safari committed the selection and the preview displayed “Product workspace Research.”                                                                   |
| Sidebar and reload | Switch to dark mode on Buttons, follow links through the catalog, then reload Selects. | The selected theme carried across routes and reload. The showcase and the preview both displayed the dark palette.                                       |
| Narrow layout      | At 375 × 812, open navigation, follow **Modals**, and create a project.                | The drawer closed on navigation. The modal opened and confirmed inside the narrow preview.                                                               |

## macOS Firefox

First pass on November 29, 2026 against `7cd6022`. Firefox 161.0 on macOS 26.5.1. The desktop pass repeated the Safari cases above, using `firefox-smoke` in the form field.

- Button properties updated the iframe, the code panel showed packages and source, and Reset restored the enabled button in a fresh frame.
- The Dropdown menu opened inside the iframe, showed a disabled item, and closed after the selected action displayed its confirmation. The Modal preview reported both cancel and create outcomes.
- Form Field retained its hint and updated the project address. The native Select committed **Research lab** and updated the preview summary.
- Dark mode persisted across catalog navigation and a reload. Both the showcase and the Modal preview displayed the dark palette.
- At 375 × 812 CSS pixels in Firefox Responsive Design Mode, the navigation drawer closed after choosing **Modals**. The dialog opened inside the preview. Scrolling the dialog revealed its action buttons, and **Cancel** dismissed it.

## Production PWA

First pass on November 29, 2026 against `b7aa829`. Chrome 158.0.8127.88 on macOS 26.5.1. The test server used `Cache-Control: no-store` and a fresh local origin.

1. Opened `/buttons` with no query parameters and waited for `/ngsw/state` to report `NORMAL`. The installed manifest listed 263 prefetched files.
2. Opened **Form Fields**, stopped the server, and confirmed the origin refused HTTP connections. Reloading `/form-fields` restored the API reference and the iframe. Entering `offline-check` updated the preview address to `studio.example/offline-check`.
3. Opened **Modals** for the first time while offline. The documentation and iframe loaded, and the dialog reported “Project created.”
4. Built a second release with `yarn build:showcase --output-path <temporary-directory> --subresource-integrity`. This added an integrity attribute to the generated entry script while keeping the application chunks identical. Restarted the server at the same origin with the second build. The first reload used the cached release and triggered an update check. Once `/ngsw/state` reported the new manifest, a second reload showed the new integrity attribute in both the showcase and the iframe. [Angular service worker update behavior](https://angular.dev/ecosystem/service-workers/getting-started)
5. Stopped the server again and reloaded `/modals`. Both documents still used the second release, and the iframe dialog opened and dismissed successfully.

## Production bundle budget

The November 29 production build reported **597.19 kB** of initial files and **99.09 kB** estimated transfer size. That leaves 2.81 kB before the 600 kB warning threshold and 602.81 kB before the 1.2 MB error threshold. The PWA's offline installation prefetches 6.19 MB of local files before HTTP compression, including lazy routes and playgrounds.

The build also reported existing component stylesheet warnings for the documentation page (4.46 kB) and Theme Builder (6.70 kB) against the 4 kB stylesheet warning threshold.

On December 4, the `/input-masking` entry chunk dropped from 441.01 kB to 51.28 kB before compression and from 36.35 kB to 11.72 kB with Brotli. Web code samples now store the authored source once and encode the highlighting separately. Presets and specialized examples share a chunk that loads when either section enters view. On a fresh direct navigation with service workers bypassed, the browser requested 943.27 kB of JavaScript before scrolling, down from 1,334.35 kB. The shared app's initial assets grew by 47 bytes.

Chrome verified the starter mask, deferred examples, and source tabs at 320px and 1440px across all 35 themes. The deferred examples also worked on a first visit to `/input-masking` after the PWA had finished installing on `/buttons` and the origin was taken offline.

After the documentation updates, the initial showcase build measured **603.66 kB**. Scoping Tailwind source detection to the web showcase and the compiled CDK modules reduced the initial build to **598.21 kB**, 1.79 kB below the warning threshold. Initial CSS fell from 395.73 kB to 390.28 kB, and the estimated initial transfer size fell from 100.17 kB to 99.55 kB. All 283 JavaScript files and all 35 preset theme rules matched the baseline. The two component stylesheet warnings remain.

Chrome compared settled styles on all 76 showcase routes in the light theme and on seven representative routes across all 35 themes. Sampled styles and viewport widths matched in the showcase and its playground frames at 320px and 1440px.

Both production builds passed an offline Chrome check. After the service worker took control on Buttons and the origin was stopped, Chrome opened the previously unvisited Modals route, loaded its themed playground, and created a project before and after a full page reload.

The next stylesheet pass cleared both component warnings. The shared documentation styles now load with the documentation layout. The common demo rules appear in one output chunk instead of 69, and the complete build prefetches 90.78 kB less before compression. Theme Builder's emitted component stylesheet fell from 6.74 kB to 3.77 kB. The initial showcase bundle measured 598.37 kB.

Chrome matched the prior Theme Builder layout across all 35 presets at 320px and 1440px and checked both sides of four responsive breakpoints. Preset selection, color editing, preview modes, CSS export, and saved theme application passed. The offline navigation check also passed with the consolidated documentation styles.

The Theme Builder export dialog uses the shared modal's responsive width. It measures about 293px in a 320px viewport and 512px at desktop width. Chrome verified pointer Copy and Close at eight widths from 280px to 1440px, including every preset at 320px, 360px, and 1440px. Long SCSS lines scroll within the code viewer, and closing the dialog returns focus to the CSS button.

See [Web follow-ups](web-todo.md) for the remaining coverage.
