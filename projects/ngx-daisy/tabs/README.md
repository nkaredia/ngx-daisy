# @ngx-daisy/cdk/tabs

Standalone Angular tabs with daisyUI appearance. See the [component guide](../../../docs/remaining-components.md) for imports, APIs, examples and behavior. Showcase: `/tabs`.

## daisyUI alignment

The default variant is now default (unadorned native tabs); specify variant="border" for the previous appearance. Lifted panels inherit native top/bottom border/radius variables on the host, with a bridge for the separate accessible tablist. Box styling is applied once to the list. Vertical tabs place the panel beside the list. All keyboard/CDK behavior and hidden/inert inactive panels are retained.

Lifted tabs also mirror daisyUI’s first-inactive-tab border exception across the separate accessible tablist. This hides the heading edge beside the rounded panel corner when a later tab is active, for top/bottom placement and RTL. It uses native border/color tokens and preserves application overrides.

## Opt-in Angular Aria composition

The original `DsyTabs`, `DsyTab` and `DsyTabPanel` API remains unchanged, including numeric indices and CDK typeahead. For explicit named values and Angular Aria interaction, import `DsyAriaTabs`, `DsyAriaTabList`, `DsyAriaTab`, `DsyAriaTabPanel` and `DsyAriaTabContent` from the same secondary entry point.

```html
<dsy-aria-tabs variant="lift">
  <div
    dsyAriaTabList
    [(selectedTab)]="selected"
    selectionMode="follow"
    [softDisabled]="false"
    aria-label="Account"
  >
    <button dsyAriaTab value="profile">Profile</button>
    <button dsyAriaTab value="billing">Billing</button>
  </div>
  <section dsyAriaTabPanel value="profile">
    <ng-template dsyAriaTabContent>Profile settings</ng-template>
  </section>
  <section dsyAriaTabPanel value="billing">
    <ng-template dsyAriaTabContent>Billing details</ng-template>
  </section>
</dsy-aria-tabs>
```

Initialize `selected` as a string model, for example `signal<string | undefined>('profile')`. Every tab and matching panel requires the same unique `value`. Keep the list and panels as direct children of `dsy-aria-tabs`. The explicit list is the injection boundary required by Aria; it avoids a proxy directive, private pattern access or recreating application-owned buttons.

The root owns `variant`, `size` and `placement`. List inputs forward Aria's `selectedTab`/`selectedTabChange`, `selectionMode` (`follow` or `explicit`), `orientation`, `wrap`, `softDisabled`, `focusMode` and `disabled`. The list's `aria-label` names its tablist. Follow selects with focus; explicit waits for activation. Angular CDK directionality supplies RTL, including a surrounding `Dir` directive. Aria's default focus strategy is roving; its default soft-disabled mode allows disabled tabs to receive focus while preventing activation. Use `[softDisabled]="false"` for skipped, native-disabled buttons. Disabled tabs and disabled lists also block application click handlers.

Panels retain content after first attachment by default. Set `[preserveContent]="false"` to request Aria's destroy-on-hide content lifecycle. Hidden panels remain hidden/inert. If application selection moves away from a focused panel, focus returns to the selected tab. A panel has a native themed outer section and an internal Aria panel with its generated relationships; the native `id` on the outer section is independent of that internal panel ID. Tabs forward Aria's optional `id` input.

The Aria path follows Aria's keyboard contract and does not add the legacy API's label-based typeahead. Existing numeric-index consumers retain that feature. All daisyUI classes still pass through the library's prefix formatter, and the shared lifted-tab seam, bottom placement and vertical layout rules cover both roots. Use application classes on the list, tabs and panel surface to customize them. No app provider or additional icon configuration is needed.

This is a separate opt-in composition, not an automatic migration of existing markup. SSR/hydration and comprehensive assistive-technology verification remain separate validation work.
