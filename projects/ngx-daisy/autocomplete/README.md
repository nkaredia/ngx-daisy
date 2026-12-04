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

Each option's unique `value` is its display text. The field filters suggestions by case-insensitive substring match. The default `minQueryLength` is `1`. Set it to `0` to show suggestions when the empty field receives focus. `emptyText` supplies the message when no options match. Typing writes a string, clearing writes `''`, and an external `null` value displays an empty field. Use an Angular Forms validator when the application requires a value from a fixed set.

The first available suggestion is highlighted when the list opens. Use Arrow Down or Arrow Up to navigate, Enter to accept the active suggestion, and Escape to close. Focus stays in the text field while navigating suggestions. Tab moves to the next control. A chosen suggestion writes its text to the form and emits `optionSelected`. Disabled options cannot be chosen. The component uses Angular Aria semantics and a CDK connected overlay. [Angular Aria Autocomplete](https://angular.dev/guide/aria/autocomplete)

Use `DsyFormField` or supply `aria-label` or `aria-labelledby`. The field supports form hints, error descriptions, and disabled and read-only state. Use `inputClass` and `panelClass` for app-owned styles. The popup inherits its field’s daisyUI theme. Try the playground at `/autocompletes`.
