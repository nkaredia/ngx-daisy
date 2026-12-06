# Native form composition

Select, Searchable Select, Form Field, Fieldset, Label and Validator extend the native Data Input catalog. The controls use the existing native Button, anchored Menu and theme infrastructure with no additional plugin or browser dependency.

| Family            | Entry point                           | Host                              | Responsibility                                                              |
| ----------------- | ------------------------------------- | --------------------------------- | --------------------------------------------------------------------------- |
| Select            | `@ngx-daisy/native/select`            | `GridLayout[dsySelect]`           | String-valued Signal Forms control with a custom anchored selection popover |
| Searchable Select | `@ngx-daisy/native/searchable-select` | `GridLayout[dsySearchableSelect]` | Nullable single selection with a filter inside the anchored popover         |
| Form Field        | `@ngx-daisy/native/form-field`        | `StackLayout[dsyFormField]`       | Label, required marker, helper/error text and native focus                  |
| Fieldset          | `@ngx-daisy/native/fieldset`          | `StackLayout[dsyFieldset]`        | Themed visual grouping with a legend and description                        |
| Label             | `@ngx-daisy/native/label`             | `Label[dsyLabel]`                 | Themed label with optional focus forwarding                                 |
| Validator         | `@ngx-daisy/native/validator`         | `Label[dsyValidatorHint]`         | Schema-backed validation message in an authored layout                      |

## Select

Import `DsySelect`, `DsyFormField`, `DsyFieldset` and Angular's `FormField` in the consuming component. For example, define a string-valued model and schema:

```ts
readonly profile = signal({ region: '' });
readonly fields = form(this.profile, (path) => {
  required(path.region, { message: 'Choose a delivery region.' });
});
readonly regions: readonly DsySelectOption[] = [
  { value: 'us', label: 'United States', description: 'Delivery in 3–5 business days.' },
  { value: 'ca', label: 'Canada', description: 'Delivery in 5–8 business days.' },
  { value: 'other', label: 'More destinations', disabled: true },
];
```

```html
<StackLayout dsyFieldset legend="Delivery preferences" description="Choose your destination.">
  <StackLayout dsyFormField label="Delivery region" hint="Compare delivery estimates in the list.">
    <GridLayout
      dsySelect
      [formField]="fields.region"
      [options]="regions"
      placeholder="Choose your region"
    ></GridLayout>
  </StackLayout>
</StackLayout>
```

Select implements `FormValueControl<string>` with a `value` model; direct `[(value)]` also works. Options require unique string values and labels; descriptions and disabled state are optional. An unmatched value keeps the Angular model intact and displays the placeholder. No enabled options disables the trigger. This first native Select is single-selection and intended for short option lists; multi-select, search and virtualized lists are not implemented.

The trigger opens a custom NativeScript popover anchored to its native Button. The selected option has a checkmark. Choosing an enabled option updates the form immediately; outside dismissal preserves the current value. Select emits `touch` when the panel closes. Disabled, read-only or hidden state and replacement of the options close an open snapshot and guard stale callbacks. See [native popovers](native-popover.md) for RootLayout setup, anchoring and platform dismissal.

`label` and `description` override inherited Form Field metadata. `placeholder` is localizable. The trigger keeps the selected value left-aligned and reserves a separate right-hand area for a decorative chevron. The field is one native Button/accessibility control. Long values truncate before the indicator. Dropdown keeps its ordinary button trigger.

`dsyColor`, `size`, `triggerClass` and `indicatorClass` configure the trigger. `panelClass`, `optionClass` and `maxHeight` style/bound the panel. The detached panel reapplies the declaring theme reactively. Import `DsySelectOptionTemplate` for a custom `ng-template[dsySelectOption]`; it receives the original option as `$implicit` and a `selected` boolean. The native option Button owns all interaction and accessibility, so the template must contain render-only content. `focus()` forwards to the native trigger when enabled.

Select no longer uses a draft/confirmation sheet: `confirmText` and `cancelText` remain removed. Use Modal for workflows requiring explicit confirmation. The custom popover restores panel/option styling and permits provider-owned icons, badges and supporting text.

## Searchable Select

Import `DsySearchableSelect` and `DsySelectOptionTemplate` from `@ngx-daisy/native/searchable-select`. Bind a Signal Forms field with a `string | null` value, or use `[(value)]` for standalone state. Each option has a unique string `value` and a `label`, with optional `description` and `disabled` fields.

```html
<StackLayout dsyFormField label="Destination workspace">
  <GridLayout
    dsySearchableSelect
    [formField]="fields.workspace"
    [options]="workspaces"
    placeholder="Choose a workspace"
    searchLabel="Search workspaces"
    searchPlaceholder="Find a workspace"
  >
    <ng-template dsySelectOption let-workspace let-selected="selected">
      <StackLayout>
        <label [text]="workspace.label" [class.font-bold]="selected"></label>
        <label [text]="workspace.description" textWrap="true"></label>
      </StackLayout>
    </ng-template>
  </GridLayout>
</StackLayout>
```

The trigger displays the current choice. Opening it focuses the search field inside the native popover. The heading and search field stay above the scrolling results. Search filters labels case-insensitively while the form retains the selected ID. Choosing an enabled result commits its ID and emits `optionSelected`. The keyboard’s Search action commits when exactly one enabled result matches. Dismissal discards the query. Write `null` to clear the selection.

Use `emptyText` to customize the no-results message and `inputClass` to style the search field. The trigger, indicator, option and panel styling hooks mirror Select. `dsySelectOption` receives the original option and a `selected` flag. Put visual content in the template and supply meaningful `label` and `description` values for the native option Button’s accessibility name and hint. `focus()` moves native focus to the trigger.

## Form Field

Place one Angular `FormField` binding inside each wrapper. Form Field queries that binding's reactive `FieldState`, shows a required marker, replaces its hint with the first validation error after touch, and collapses when the field is hidden. It does not own the model, validators or a second value accessor. Multiple bindings in one wrapper are rejected; use separate wrappers inside a Fieldset.

Input, Textarea, Toggle, Checkbox, Radio Group, Range, Select and Searchable Select inherit the wrapper's label and current help/error description when their explicit inputs are empty. Context flows through the exported `DSY_NATIVE_FIELD` token and `DsyNativeFieldContext` read-only signals, which custom native controls may also consume. Radio options keep their own accessible names and use the group context for supporting description. Standalone controls retain their own labels/fallbacks.

Tapping the wrapper’s label asks the Angular field to focus its bound native control. Error context is passed through native accessibility hints, and the message Label uses a polite live region where supported by the OS. Screen-reader announcement behavior still needs device testing. Explicit control label/description inputs take precedence over inherited metadata.

For controls used without Angular `FormField`, the wrapper can display `label`, `hint` and an explicit `error`. It cannot infer required/hidden state or focus a bound field in that mode. `errorFallback` supplies a localizable fallback when a validator has no message. Wrapper, label and message classes are `.dsy-native-form-field`, `.dsy-native-field-label`, `.dsy-native-field-message` and `.dsy-native-field-error`.

## Label

Import `DsyLabel` from `@ngx-daisy/native/label` to style a native `Label`. A direct child of `DsyFormField` replaces its generated label. Keep `DsyFormField.label` populated so the field inherits an accessible name. When authoring the visible label, include any required indicator the design calls for. Set `decorative` when the label repeats the control’s accessible name. This keeps the label visible and tappable and removes it from the accessibility tree.

<!-- prettier-ignore -->
```html
<StackLayout dsyFormField label="Recipient name" hint="Use the name on the mailbox.">
  <Label dsyLabel decorative text="Recipient name"></Label>
  <TextField dsyInput [formField]="fields.name" />
</StackLayout>
```

A standalone label can use `[dsyLabelFor]` with a `DsyLabelTarget`, an object with a native `focus()` method. An explicit target takes precedence over the surrounding Form Field’s bound control. Supply an accessible name to the target control separately.

## Validator

Import `DsyValidatorHint` from `@ngx-daisy/native/validator` to place a validation message in the form layout. A direct child of `DsyFormField` replaces its generated message. Put the validators in the Angular Signal Forms schema and pass that field to the control. The message shows the first schema error after touch and clears when the value becomes valid. The wrapper’s explicit `error` and `errorFallback` work with both message placements.

<!-- prettier-ignore -->
```html
<StackLayout dsyFormField label="Email address" hint="We use this address for your receipt.">
  <TextField dsyInput [formField]="fields.email" keyboardType="email" />
  <Label dsyValidatorHint showHint></Label>
</StackLayout>
```

The label collapses until an error needs to be displayed. Set `showHint` to show the wrapper's guidance while there is no error. The native field still inherits the current accessibility hint when visual guidance is collapsed. The message requests a polite live region where the OS supports it. VoiceOver announcements need device verification.

## Fieldset

Fieldset renders `legend`, optional `description`, and projected content inside a themed surface. It inherits base colors, border width and box radius. `legendClass` and `bodyClass` expose internal visual slots; the host accepts app utilities and native style overrides. `hidden` collapses the group. It does not disable or validate child controls: put group state in the Angular schema so controls and form state agree.

The showcase has separate Select, Form Field, Fieldset, Label and Validator pages. Examples cover destination selection, grouped contact details, tapping an authored label to focus its field, and displaying schema feedback in an authored layout.

## Verification

Native unit tests cover inherited labels/hints, touched validation and recovery, explicit label overrides, hidden fields, focus forwarding, immediate select updates and outside dismissal, unavailable options, external model preservation, disabled/read-only/hidden guards and early cancellation. The suite also covers explicit label targets, decorative labels, authored message placement and accessibility hint updates.

Earlier system-menu verification (before the custom popover replacement): on iPhone 17 / iOS 26.5, verified the anchored native menu with the current selection checked, disabled destinations, option descriptions and immediate selection updating the bound region from United States to Canada. Existing form validation/focus coverage remains in the unit suite. These are simulator interactions and accessibility-tree inspection, not a screen-reader audit. Android rendering, native back behavior, large text and software-keyboard avoidance remain separate device checks.

Current custom popover behavior and simulator checks are recorded in [native popover verification](native-popover.md#verification).
