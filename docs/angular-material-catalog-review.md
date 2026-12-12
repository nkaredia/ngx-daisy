# Angular Material catalog review

The first two ngx-daisy additions for hexaVU are a **single-date popup datepicker** and a **component dialog opened from code**. The datepicker has a focused first use in the transaction filter. A dialog service can then cover several screens that open a component with input data and receive its result.

Reviewed November 29, 2026. The comparison covers the 35 component entry points exported by the Angular Material 22.2.0 package installed in hexaVU. Consumer needs come from the Angular browser and Electron frontend's imports, templates, and event handlers. The ngx-daisy side was checked against public exports, implementations, and showcase documentation. [Angular Material component source](https://github.com/angular/components/tree/main/src/material)

## First consumer

hexaVU imports 16 Material component families and its native date adapter. Most of those usages already have an ngx-daisy equivalent or a composition. The remaining work centers on the behaviors below.

| Consumer use                                                        | Current ngx-daisy fit                                                                                                                                                               | Migration check                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Typed date input with a calendar popup in the transaction filters   | `DsyDatepicker` connects manual input and a `DsyCalendar` popup to a date-only value.                                                                                               | Keep one date-only value for text entry and popup selection. Preserve clearing, invalid-date feedback, filter refresh on a committed date, and the same calendar day across time zones. Convert the current `Date` representation at the application boundary. |
| Dialogs opened with data and observed for a close result            | `DsyDialog` creates a component in `DsyModal`, supplies typed data, and emits a typed result after closure.                                                                         | Exercise stacked dialogs, theme inheritance, focus restoration, and configurable panel width in the consumer.                                                                                                                                                  |
| Status chip sets                                                    | `DsyBadge` and ordinary list or grouping markup cover the display.                                                                                                                  | Preserve status text, group labels, and wrapping. The current chips are display labels.                                                                                                                                                                        |
| Single-choice dropdowns in forms and filters                        | `DsySelect` supports native options. `DsySearchableSelect` filters by label and stores an ID.                                                                                       | Exercise template-driven and reactive forms alongside value/change bindings. Use the searchable control when people need to filter a longer list.                                                                                                              |
| Filter tabs controlling a shared results region                     | Named `DsyTabs` can own the active filter. The app still owns its data and request lifecycle.                                                                                       | Compare named tabs with `DsyFilter` buttons in a single results region. Verify focus, active state, and one refresh per selection.                                                                                                                             |
| App shell, forms, cards, checkboxes, disclosure, loading, and icons | `DsyDrawer`, `DsyNavbar` or a header, `DsyMenu`, `DsyFormField`, `DsyInput`, `DsyButton`, `DsyCard`, `DsyCheckbox`, `DsyAccordion`, `DsyProgress`, and `DsyIcon` cover these roles. | Start with a small read-only screen and one form. Verify the Angular server build and Electron renderer, then migrate the shared shell with its responsive navigation.                                                                                         |

The current consumer installs Material and CDK at `22.2.0`. `@ngx-daisy/cdk` requires CDK `^22.2.3` and Angular Aria `^22.2.3`. For a mixed-library pilot, use matching Material and CDK versions that satisfy both packages, then compile against local packages while they are private. [ngx-daisy peer dependencies](../projects/ngx-daisy/package.json)

## Catalog map

| Material entry point | ngx-daisy fit and remaining work                                                                                                               |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `autocomplete`       | `DsyAutocomplete` offers editable text and time suggestions through Angular Aria Combobox, Listbox, and CDK Overlay.                           |
| `badge`              | Compose `DsyIndicator` and `DsyBadge` for attached status text or counts.                                                                      |
| `bottom-sheet`       | Start with `DsyModal` at `placement="bottom"`. A dedicated sheet API has no current consumer use.                                              |
| `button`             | `DsyButton` covers native buttons and links.                                                                                                   |
| `button-toggle`      | Use `DsyButton` with `aria-pressed` for independent toggles, `DsyRadioButton` for exclusive form choices, and `DsyJoin` for shared edges.      |
| `card`               | Use `DsyCard`, `DsyCardBody`, `DsyCardTitle`, `DsyCardActions`, and projected media.                                                           |
| `checkbox`           | `DsyCheckbox` on a native input with Angular form binding.                                                                                     |
| `chips`              | `DsyChips` reuses `DsyBadge` in collections that support adding, removing, and selecting chips.                                                |
| `datepicker`         | `DsyDatepicker` and `DsyDateRangePicker` share their popup and `DsyCalendar`. The calendar includes month and year navigation.                 |
| `dialog`             | `DsyModal` covers declarative dialogs. `DsyDialog` mounts components using the same modal lifecycle.                                           |
| `divider`            | `DsyDivider` covers horizontal and vertical separators.                                                                                        |
| `expansion`          | `DsyAccordion` coordinates multiple panels. `DsyCollapse` covers a single disclosure.                                                          |
| `form-field`         | `DsyFormField` connects native and composed controls to labels, hints, and errors.                                                             |
| `grid-list`          | Use CSS Grid or Tailwind grid utilities for fixed or responsive tile layouts.                                                                  |
| `icon`               | `DsyIcon` wraps projected icons supplied by the consumer.                                                                                      |
| `input`              | `DsyInput` and `DsyTextarea` preserve native bindings.                                                                                         |
| `list`               | `DsyList` covers semantic display lists and provides the visual foundation for `DsyTree`. Use `DsyMenu` with links for site navigation.        |
| `menu`               | `DsyDropdown` handles floating action menus. `DsyMenu` covers site navigation. Cascading action submenus need a dedicated interaction example. |
| `paginator`          | `DsyPagination` supplies page navigation and change events. Compose a page-size selector and range summary where needed.                       |
| `progress-bar`       | `DsyProgress` supplies determinate and indeterminate native progress.                                                                          |
| `progress-spinner`   | `DsyLoader` provides indeterminate rings. `DsyRadialProgress` displays determinate progress.                                                   |
| `radio`              | `DsyRadioButton` styles native radio options. `DsyRadioGroup` supplies grouping and shared form validation.                                    |
| `select`             | `DsySelect` covers native single and multiple selection. `DsySearchableSelect` covers single selection with label filtering and separate IDs.  |
| `sidenav`            | `DsyDrawer` covers persistent side navigation and modal over mode.                                                                             |
| `slide-toggle`       | `DsyToggle` covers the native switch presentation on a checkbox.                                                                               |
| `slider`             | `DsyRange` covers single-value sliders. A dual-thumb interval control is a separate forms interaction.                                         |
| `snack-bar`          | `DsyToastService` handles text announcements and dismissal. Use `DsyToast` projection for an app-owned action.                                 |
| `sort`               | `DsySort` and `DsySortHeader` cover sortable table columns.                                                                                    |
| `stepper`            | `DsyStepper` uses CDK Stepper for interactive, form-gated workflows and `DsySteps` for the visual indicators.                                  |
| `table`              | `DsyDataTable` extends CDK Table with standalone declarations. See the [implementation review](#table-implementation).                         |
| `tabs`               | `DsyTabs` covers positional and named panels. Use native router links for navigation between separate pages.                                   |
| `timepicker`         | `DsyAutocomplete` in time mode provides locale-aware suggestions, typed entry, bounds, and configurable intervals with `HH:mm` form values.    |
| `toolbar`            | Compose `DsyNavbar` or a semantic header for layout. Use `DsyJoin` with opt-in Angular Aria Toolbar for grouped commands.                      |
| `tooltip`            | `DsyTooltip` supplies a themed CDK overlay and description.                                                                                    |
| `tree`               | `DsyTree`, `DsyTreeItem`, and `DsyTreeGroup` compose Angular Aria Tree interaction with the same visual primitives as `DsyList`.               |

## Table implementation

`DsyDataTable` extends `CdkTable` to render dynamic rows with standalone ngx-daisy column, cell, row, and empty-state declarations. `DsyTable` applies daisyUI styling to authored tables and tables that use the original CDK selectors. `DsyTableDataSource` filters, sorts, and paginates a local array. `DsyPagination` is available for applications to bind to either local paging state or a server result total. For individually pinned columns, use column definitions with `sticky` or `stickyEnd`. The simpler `pinRows` and `pinCols` inputs apply daisyUI's header/footer and header-cell rules. [ngx-daisy Table](../projects/ngx-daisy/table/README.md#dynamic-tables) · [Material Table](https://github.com/angular/components/blob/main/src/material/table/table.md#sticky-rows-and-columns) · [daisyUI Table](https://daisyui.com/components/table/)

The November 29, 2026 production check in Chrome confirmed numeric sorting in both directions, return to source order, case-insensitive filtering, an empty result, and second-page rendering. In the iframe, pinning changed the header and footer groups and the body row header to `position: sticky`. The follow-up addressed three sort behaviors.

- **Combined sort change.** `(sortChange)` supplies the selected column and direction in one event after both models update. [Material Sort](https://github.com/angular/components/blob/main/src/material/sort/sort.md#adding-sort-to-table-headers)
- **Mixed-value ordering.** The default comparator orders numbers and numeric strings together, compares text by locale, and keeps missing values at the end. Regression tests check the same values supplied in different orders. [Table data source implementation](../projects/ngx-daisy/table/table.ts)
- **Accessible sort feedback.** The sorted column exposes `aria-sort`. Buttons support localized action descriptions, and each user-initiated change can be announced politely. [WAI sortable table example](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/) · [Table sorting](../projects/ngx-daisy/table/README.md#sorting)

hexaVU currently displays server-paged transaction cards. `DsyPagination` can use the API total and current page index in that layout. If hexaVU adds a table view, bind the returned rows to `DsyDataTable` and keep filtering, paging, and request cancellation in the application. The local data source is for a complete in-memory collection.

## Delivery order

1. Build the **single-date popup** around `DsyCalendar`. Cover typed input, clear, min/max and filtered dates, locale, disabled/read-only state, Angular Forms integration, and focus on open and close. Verify that popup selection and typed entry commit consistently and preserve the date across time zones. [Material datepicker behavior](https://github.com/angular/components/blob/main/src/material/datepicker/datepicker.md) · [WAI datepicker interaction example](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/)
2. Add **on-demand component dialogs** to the Modal entry point. Verify typed data and results, result delivery on explicit close and dismissal, theme inheritance, focus restoration, nested drawer and dialog behavior, and disposal on destruction. Reuse the shared overlay lifecycle. [Material dialog behavior](https://github.com/angular/components/blob/main/src/material/dialog/dialog.md) · [ngx-daisy Modal](actions.md#modal)
3. Run the **hexaVU integration pilot** with the existing equivalents and the two new capabilities. Use local packages, test both renderer targets, and migrate one form and one programmatically opened dialog before working through the remaining screens.

The web follow-up added editable and selectable chips to Badges, Tree navigation to Lists, calendar range and month/year views to Datepicker, and a time mode to Autocomplete. Each uses the existing family's showcase page. [Badge guide](../projects/ngx-daisy/badge/README.md) · [List guide](../projects/ngx-daisy/list/README.md) · [Datepicker guide](../projects/ngx-daisy/datepicker/README.md) · [Autocomplete guide](../projects/ngx-daisy/autocomplete/README.md)

## hexaVU pilot

On December 12, 2026, the [hexaVU pilot](https://github.com/nkaredia/hexaVU/tree/ff010481554e11c67ca04551c4ce34e96454ced8) used local Yarn archives of `@ngx-daisy/core` and `@ngx-daisy/cdk` built from `9d14006`. The rest of the application kept Angular Material.

- **Transaction filters** use Datepicker, Form Field, Input and Button. Dates stay in local calendar time. The field accepts `YYYY-MM-DD` and the POS API still receives `MM-DD-YYYY`. Changing the date preserves the register and active tab and resets pagination. Invalid or cleared dates suppress transaction requests.
- **Camera zone editing** uses `DsyDialog`. Cancel and Escape discard the draft and restore focus. Saving the dialog returns the edited zones, including an empty list. Only saving the parent screen persists the configuration.

The production web and desktop builds, immutable Yarn install and 68 frontend tests passed. Chrome and the Electron development app exercised both flows with mocked services in two time zones. Live cameras, real transactions and the packaged desktop installer were outside this check.

Compared with hexaVU `4ee8ea8`, the initial bundle grew from 604 kB to 681 kB. Both builds exceeded the 500 kB warning budget. Including shared files, estimated transfer for a first visit to Transactions rose from 203 kB to 211 kB.
