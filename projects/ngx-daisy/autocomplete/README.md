# Autocomplete

Import `DsyAutocomplete` from `@ngx-daisy/cdk/autocomplete`. Use it when a field can accept text and suggest common values, such as a destination or project name. Bind `[(value)]` or use a Signal Forms field.

```ts
import { Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyAutocomplete, type DsyAutocompleteOption } from '@ngx-daisy/cdk/autocomplete';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';

@Component({
  selector: 'app-destination-field',
  imports: [DsyAutocomplete, DsyFormField, DsyHint, FormField],
  template: `
    <dsy-form-field label="Destination">
      <dsy-autocomplete
        [formField]="fields.destination"
        [options]="destinations"
        placeholder="Enter a city"
      />
      <dsy-hint>Type part of a city name to find suggestions.</dsy-hint>
    </dsy-form-field>
  `,
})
export class DestinationField {
  readonly fields = form(signal<{ destination: string | null }>({ destination: '' }));
  readonly destinations: readonly DsyAutocompleteOption[] = [
    { value: 'Austin' },
    { value: 'Boston' },
    { value: 'Toronto', disabled: true },
  ];
}
```

Each option's unique `value` provides its default display text, the text used for filtering, and the value written when selected. Filtering uses a case-insensitive substring match. The default `minQueryLength` is `1`. Set it to `0` to show suggestions when the empty field receives focus. `emptyText` supplies the message when no options match. Typing writes a string, clearing writes `''`, and an external `null` value displays an empty field. Use an Angular Forms validator when the application requires a value from a fixed set.

The first available suggestion is highlighted when the list opens. Use Arrow Down or Arrow Up to navigate, Enter to accept the active suggestion, and Escape to close. Focus stays in the text field while navigating suggestions. Tab moves to the next control. A chosen suggestion writes its text to the form and emits `optionSelected`. Disabled options cannot be chosen. The component uses Angular Aria semantics and a CDK connected overlay. [Angular Aria Autocomplete](https://angular.dev/guide/aria/autocomplete)

Use `DsyFormField` or supply `aria-label` or `aria-labelledby`. The field supports form hints, error descriptions, and disabled and read-only state. Use `inputClass` and `panelClass` for app-owned styles. The popup inherits its field’s daisyUI theme. Try the playground at `/autocompletes`.

## Pick a time

Set `mode="time"` to reuse the same input and popup for clock times. The model uses 24-hour `HH:mm` strings and `null` for an empty field. The input accepts `HH:mm` or the format shown in the selected `locale`. Choosing a suggestion stores `HH:mm` and displays the localized time. A bad entry stays visible with a parse error while the last valid value stays in the model.

```html
<dsy-autocomplete
  mode="time"
  aria-label="Visit time"
  locale="en-US"
  minTime="08:30"
  maxTime="17:00"
  [interval]="30"
  [(value)]="visitTime"
/>
```

The `interval` is measured in minutes, starting from `minTime` or midnight. The upper bound defaults to `23:59`. Suggestions can also come from `options` with canonical time values and optional `label` and `disabled` fields. People can type any valid time within the bounds, including times between suggestions. Use your Angular form schema for business rules that apply to programmatic model changes. The default `mode="text"` still accepts and suggests ordinary text.

## Customize suggestions

Add `DsyAutocompleteOptionTemplate` from `@ngx-daisy/cdk/autocomplete` to your component's imports. Place a `<ng-template dsyAutocompleteOption>` inside the Autocomplete. The template renders once for each matching suggestion and can use data from the surrounding component. [Angular template fragments](https://angular.dev/guide/templates/ng-template)

```html
<dsy-autocomplete aria-label="Destination" [options]="destinations">
  <ng-template dsyAutocompleteOption let-city let-active="active">
    <span class="block" [class.font-semibold]="active">{{ city.value }}</span>
    <span class="block text-sm">{{ countryByCity[city.value] }}</span>
  </ng-template>
</dsy-autocomplete>
```

`let-city` receives the `DsyAutocompleteOption`, including its `disabled` flag. `let-active="active"` indicates the highlighted suggestion. Selecting a row writes `city.value` to the input and the form.

Include a concise text label in each option and mark decorative icons `aria-hidden="true"`. Keep the template content noninteractive. The containing option handles focus, selection, and the disabled state. [WAI-ARIA listbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)
