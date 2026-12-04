import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'autocomplete',
  entryPoint: '@ngx-daisy/cdk/autocomplete',
  summary: 'Offer editable text suggestions or localized times through the same combobox.',
  usage: [
    'Use Autocomplete when people can enter their own text or choose a suggestion. Use a native Select when the form must choose from a fixed list.',
    'Supply unique option values. The text matches any part of an option without regard to case. A disabled option remains visible when it matches. Set minQueryLength to 0 to show suggestions when an empty field receives focus.',
    'Set mode to time to offer clock times. Choose a suggestion or type a time within the configured bounds.',
  ],
  angular: [
    'Use [(value)] for standalone state or [formField] with Angular Signal Forms. The field value contains the typed text or the chosen suggestion. Add field validation in your form schema.',
    'DsyFormField connects the visible label, hints, and validation messages to the input. Use (optionSelected) when your app needs to respond specifically to a suggestion being chosen.',
    'Time mode accepts HH:mm and the locale’s displayed format. It stores HH:mm values or null for an empty field.',
  ],
  styling: [
    'The input and suggestion panel inherit daisyUI theme tokens. Pass utility classes through inputClass or panelClass to customize each part.',
    'Import DsyAutocompleteOptionTemplate and project an ng-template with dsyAutocompleteOption to render each suggestion. Use let-option for the option and let-active="active" for its highlighted state. Selection writes the option value.',
  ],
  accessibility: [
    'Give the input a visible label. Arrow keys navigate suggestions, Enter chooses the highlighted suggestion, and Escape dismisses the panel without discarding the typed text. Focus remains on the input while navigating suggestions.',
    'Include a readable label in each custom suggestion. Use text, images, and decorative icons inside the template. Keep buttons and other interactive controls outside the listbox options.',
  ],
  apiNotes: [
    {
      name: 'options',
      description: 'Suggestions with a unique string value and optional label and disabled flag.',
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
import { DsyAutocomplete, DsyAutocompleteOptionTemplate } from '@ngx-daisy/cdk/autocomplete';
import { DsyFormField } from '@ngx-daisy/cdk/form-field';

@Component({
  selector: 'app-office-city-example',
  imports: [DsyAutocomplete, DsyAutocompleteOptionTemplate, DsyFormField],
  template: \`
    <dsy-form-field label="Office city">
      <dsy-autocomplete [options]="cities" [(value)]="city">
        <ng-template dsyAutocompleteOption let-option>
          <strong class="block">{{ option.value }}</strong>
          <small class="block">{{ regions[option.value] }}</small>
        </ng-template>
      </dsy-autocomplete>
    </dsy-form-field>
  \`,
})
export class OfficeCityExample {
  readonly city = signal<string | null>('');
  readonly cities = [{ value: 'Lisbon' }, { value: 'Porto' }, { value: 'Stockholm' }];
  readonly regions: Record<string, string> = {
    Lisbon: 'Portugal',
    Porto: 'Portugal',
    Stockholm: 'Sweden',
  };
}
`,
    },
  ],
} satisfies ComponentDocumentationContent;
