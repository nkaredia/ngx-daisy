# Web follow-ups

- [x] Compile the playground and documentation examples against the built packages in an independent Angular consumer. Run each interactive preview in its own iframe and show the example's direct package imports. See [Preview applications](../projects/showcase/src/app/playground/README.md#preview-applications).
- [x] Run and record the first macOS Safari smoke pass for forms, menus, dialogs and navigation. See [Browser smoke tests](browser-smoke-tests.md#macos-safari).
- [x] Run and record the first macOS Firefox smoke pass. See [Browser smoke tests](browser-smoke-tests.md#macos-firefox).
- [x] Verify the production PWA can reload a deep route offline, open another component route, and pick up a new deployment. See [Production PWA](browser-smoke-tests.md#production-pwa).
- [x] Review the showcase's initial bundle headroom. See [Production bundle budget](browser-smoke-tests.md#production-bundle-budget).
- [x] Resume web accessibility verification and fix the shared keyboard, semantic and reduced-motion issues found in the first pass. See the [December browser checks](web-accessibility-fixes.md#december-web-verification).
- [x] Traverse the full showcase by keyboard in Chrome and fix focus obscured by the narrow titlebar. See the [keyboard follow-up](web-accessibility-fixes.md#keyboard-and-screen-reader-follow-up).
- [ ] Finish NVDA speech checks and run VoiceOver on Safari. See the [remaining manual checks](web-accessibility-fixes.md#remaining-manual-checks).
- [x] Review the broader Angular Material catalog goal against hexaVU's needs. See the [catalog review](angular-material-catalog-review.md).
- [x] Verify the native and CDK table paths and compare sorting and paging with Angular Material. See the [Table implementation review](angular-material-catalog-review.md#table-implementation).
- [x] Add a single-date popup datepicker using the existing Calendar and date adapter. See [Datepicker](../projects/ngx-daisy/datepicker/README.md).
- [x] Extend Modal with on-demand component creation, input data, and typed close results. See [Component dialogs](../projects/ngx-daisy/modal/README.md#open-a-component-from-code).
- [x] Improve Table sorting with a combined change event, consistent mixed-value ordering, and clearer sort descriptions and announcements. See [Table sorting](../projects/ngx-daisy/table/README.md#sorting).
- [x] Add recurring Chrome, Firefox, and Safari checks for native input masking edits and Angular Forms values. See the [input masking regression suite](browser-smoke-tests.md#input-masking-regression-suite).
- [x] Close the web Material gaps for editable and selectable chips, trees, date ranges, month and year views, and time picking. Extend the existing Badge, List, Calendar, Datepicker, and Autocomplete families. See the [catalog review](angular-material-catalog-review.md#catalog-map).
- [ ] Pilot ngx-daisy in hexaVU's browser and Electron frontend. See the [delivery order](angular-material-catalog-review.md#delivery-order).
