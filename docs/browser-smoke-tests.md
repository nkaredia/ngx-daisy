# Browser smoke tests

Run `yarn build` and serve `dist/showcase/browser` with SPA fallback. Start at `/buttons?ngsw-bypass=1` on a local origin to load the production build for this check. Run each case against the full interactive playground.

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

These are representative compatibility checks. Firefox, iOS Safari, offline behavior and the parked accessibility verification remain separate follow-ups. See [Web follow-ups](web-todo.md).
