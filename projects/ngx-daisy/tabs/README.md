# @ngx-daisy/cdk/tabs

Import `DsyTabs`, `DsyTab` and `DsyTabPanel` for positional or named tabs. See the [component guide](../../../docs/remaining-components.md#tabs) and the showcase at `/tabs`.

## Selection by value

Assign a unique string value to each named tab and use the same value on its panel. Initialize `selected` as a writable signal, for example `signal<string | undefined>('profile')`.

```html
<dsy-tabs label="Account" variant="lift" [(selectedValue)]="selected">
  <button dsyTab value="profile">Profile</button>
  <button dsyTab value="billing">Billing</button>

  <section dsyTabPanel value="profile">Profile settings</section>
  <section dsyTabPanel value="billing">Billing details</section>
</dsy-tabs>
```

Named selection follows the tab through reordering. If its value is unavailable or disabled, the first enabled tab is shown until the requested tab becomes available or the user selects another tab.

## Selection by index

Bind `[(selectedIndex)]` and give each panel its zero-based tab index, such as `<section dsyTabPanel="0">`. Panels without a `value` continue to match by index. An explicit panel value takes precedence over its numeric index.

Use one selection binding for most tabs. If an app writes both models in the same update, the changed named value takes precedence. Clearing it with `undefined` selects by the current index. User activation updates both models. External writes update the displayed tab without emitting a change for the other model.

## Interaction and styling

Both selection styles support CDK arrows, Home/End, label-based typeahead, RTL and disabled-item skipping. The default automatic mode selects on focus. Use `activation="manual"` to wait for Enter or Space. Inactive panels stay instantiated, hidden and inert. Moving selection away from focused panel content returns focus to the newly selected tab.

Set `variant`, `placement`, `size` and `listClass` on the root. Panels accept ordinary classes. Lifted tabs use daisyUI theme tokens and keep the tab joined to its panel for top and bottom placement.

To migrate from the Angular Aria prototype, use these three declarations, project the buttons directly, and move the selection binding to `[(selectedValue)]` on `dsy-tabs`. Place panel contents directly inside `dsyTabPanel`. Use `activation="automatic"` or `activation="manual"` for selection on focus or explicit activation.
