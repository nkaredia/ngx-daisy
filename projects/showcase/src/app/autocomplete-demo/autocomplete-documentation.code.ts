import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'autocomplete',
  entryPoint: '@ngx-daisy/cdk/autocomplete',
  summary: 'Offer suggestions for an editable text field.',
  usage: [
    'Use Autocomplete when people can enter their own text or choose a suggestion. Use a native Select when the form must choose from a fixed list.',
    'Supply unique option values. The text matches any part of an option without regard to case. A disabled option remains visible when it matches. Set minQueryLength to 0 to show suggestions when an empty field receives focus.',
  ],
  angular: [
    'Use [(value)] for standalone state or [formField] with Angular Signal Forms. The field value contains the typed text or the chosen suggestion. Add field validation in your form schema.',
    'DsyFormField connects the visible label, hints, and validation messages to the input. Use (optionSelected) when your app needs to respond specifically to a suggestion being chosen.',
  ],
  styling: [
    'The input and suggestion panel inherit daisyUI theme tokens. Pass utility classes through inputClass or panelClass to customize each part.',
  ],
  accessibility: [
    'Give the input a visible label. Arrow keys navigate suggestions, Enter chooses the highlighted suggestion, and Escape dismisses the panel without discarding the typed text. Focus remains on the input while navigating suggestions.',
  ],
  apiNotes: [
    {
      name: 'options',
      description: 'Suggestions with a unique string value and an optional disabled flag.',
    },
    {
      name: 'optionSelected',
      description: 'Emits the chosen option value when the user selects a suggestion.',
    },
  ],
  files: [
    {
      path: 'office-city-example.ts',
      language: 'typescript',
      content: `import { Component, signal } from '@angular/core';
import { DsyAutocomplete } from '@ngx-daisy/cdk/autocomplete';
import { DsyFormField } from '@ngx-daisy/cdk/form-field';

@Component({
  selector: 'app-office-city-example',
  imports: [DsyAutocomplete, DsyFormField],
  template: \`
    <dsy-form-field label="Office city">
      <dsy-autocomplete [options]="cities" [(value)]="city" />
    </dsy-form-field>
  \`,
})
export class OfficeCityExample {
  readonly city = signal<string | null>('');
  readonly cities = [{ value: 'Lisbon' }, { value: 'Porto' }, { value: 'Stockholm' }];
}
`,
    },
  ],
} satisfies ComponentDocumentationContent;
