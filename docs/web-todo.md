# Web follow-ups

- [x] Compile the playground and documentation examples against the built packages in an independent Angular consumer. Run each interactive preview in its own iframe and show the example's direct package imports. See [Preview applications](../projects/showcase/src/app/playground/README.md#preview-applications).
- [x] Run and record the first macOS Safari smoke pass for forms, menus, dialogs and navigation. See [Browser smoke tests](browser-smoke-tests.md#macos-safari).
- [x] Run and record the first macOS Firefox smoke pass. See [Browser smoke tests](browser-smoke-tests.md#macos-firefox).
- [x] Verify the production PWA can reload a deep route offline, open another component route, and pick up a new deployment. See [Production PWA](browser-smoke-tests.md#production-pwa).
- [x] Review the showcase's initial bundle headroom. See [Production bundle budget](browser-smoke-tests.md#production-bundle-budget).
- [ ] Resume the parked screen-reader and full keyboard passes when requested. Include zoom, text spacing, and reduced motion. Keep the existing color, sizing, and syntax-highlighting audit decisions. See the [accessibility follow-ups](web-accessibility.md#current-follow-up-scope).
- [x] Review the broader Angular Material catalog goal against hexaVU's needs. See the [catalog review](angular-material-catalog-review.md).
- [x] Verify the native and CDK table paths and compare sorting and paging with Angular Material. See the [Table implementation review](angular-material-catalog-review.md#table-implementation).
- [x] Add a single-date popup datepicker using the existing Calendar and date adapter. See [Datepicker](../projects/ngx-daisy/datepicker/README.md).
- [x] Extend Modal with on-demand component creation, input data, and typed close results. See [Component dialogs](../projects/ngx-daisy/modal/README.md#open-a-component-from-code).
- [x] Improve Table sorting with a combined change event, consistent mixed-value ordering, and clearer sort descriptions and announcements. See [Table sorting](../projects/ngx-daisy/table/README.md#sorting).
- [x] Add recurring Chrome, Firefox, and Safari checks for native input masking edits and Angular Forms values. See the [input masking regression suite](browser-smoke-tests.md#input-masking-regression-suite).
- [x] Close the web Material gaps for editable and selectable chips, trees, date ranges, month and year views, and time picking. Extend the existing Badge, List, Calendar, Datepicker, and Autocomplete families. See the [catalog review](angular-material-catalog-review.md#catalog-map).
- [ ] Pilot ngx-daisy in hexaVU's browser and Electron frontend. See the [delivery order](angular-material-catalog-review.md#delivery-order).
