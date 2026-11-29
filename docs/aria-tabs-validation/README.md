# Angular Aria Tabs validation

`@ngx-daisy/cdk/tabs` exports an opt-in composition for tabs identified by string values. The caller supplies the tab list so Angular Aria can resolve its context through the template's injector. Angular's compiler requires the underlying tab's `value` input to be exposed. The existing `DsyTabs` API continues to support projected tabs, numeric selection and label typeahead. See the [Tabs API and example](../../projects/ngx-daisy/tabs/README.md).

## Verification

- The library and production showcase build passed. The existing initial bundle, documentation page and theme builder budget warnings remain.
- The full regression run passed 148 web library tests, 48 showcase tests, 94 native unit tests, four builder tests, 72 documentation examples and 14 CSS configurations.
- Seven regressions cover tab and panel relationships, inactive panel isolation, wrapping, disabled items, manual and vertical activation, right-to-left navigation, draft retention and focus recovery. The CSS configuration matrix checks the shared lifted-tab layout for both compositions.
- At 1440px and 375px, the account settings example displayed only the Billing panel after selecting it. Its plan details were visible, the lifted tab's joining edge was transparent and the page had no horizontal overflow. Returning to Profile restored the edited display name. See [browser measurements](browser-results.json).

Server rendering and hydration of the opt-in composition have not been verified. Manual screen-reader and comprehensive keyboard verification remain deferred.
