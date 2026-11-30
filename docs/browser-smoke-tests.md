# Browser smoke tests

Run `yarn build` and serve `dist/showcase/browser` with SPA fallback. For the Safari and Firefox compatibility checks, start at `/buttons?ngsw-bypass=1` on a local origin. Run each case against the full interactive playground.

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

See [Web follow-ups](web-todo.md) for the remaining coverage.
