import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'datepicker',
  entryPoint: '@ngx-daisy/cdk/datepicker',
  summary: 'Edit a date or date range using text fields and a shared popup calendar.',
  usage: [
    'Type a date in YYYY-MM-DD format or choose a day in the popup. Both paths provide the same ISO date string. Clearing the input sets the value to null.',
    'Set minDate and maxDate to ISO date strings to limit typed and calendar selections. Use dateFilter to exclude other unavailable dates, such as weekends. startAt controls the initial month when the field is empty.',
    'Use DsyDateRangePicker for two endpoints. Choose the start and end or type both dates to commit one typed range. Set startView to year or multi-year to begin with month or year choices.',
  ],
  angular: [
    'Bind the datepicker with [formField] for Angular Signal Forms or [(value)] for standalone state. Invalid draft text is reported to Signal Forms while the model retains the last accepted date. Add required and business rules to your form schema.',
    'Wrap the datepicker in DsyFormField to associate its label, hints and errors with the text field. The datepicker displays its own date-entry feedback. Use DsyError for schema messages such as a required date.',
  ],
  styling: [
    'The text input and popup calendar inherit the active daisyUI theme. Use inputClass, triggerClass and panelClass to style their respective elements.',
  ],
  accessibility: [
    'Give the input a visible label and keep the date-format hint available. The calendar button opens a named dialog and moves focus into the calendar. Choosing a day or pressing Escape returns focus to the opener.',
  ],
  apiNotes: [
    {
      name: 'value',
      description:
        'An ISO date string or null on DsyDatepicker, or a DsyDateRange or null on DsyDateRangePicker.',
    },
    {
      name: 'startView',
      description: 'Open on days (month), months (year), or years (multi-year).',
    },
    {
      name: '(monthSelected) and (yearSelected)',
      description:
        'Each event emits the first ISO date of the chosen period. Pick an actual day to update the date or range value.',
    },
    {
      name: 'open() and close()',
      description: 'Open or dismiss the popup programmatically.',
    },
    {
      name: 'locale and firstDayOfWeek',
      description: 'Customize the calendar labels and weekday order.',
    },
  ],
  files: [
    {
      path: 'delivery-date-example.ts',
      language: 'typescript',
      content: `import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { DsyDatepicker } from '@ngx-daisy/cdk/datepicker';
import { DsyError, DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';

@Component({
  selector: 'app-delivery-date-example',
  imports: [DsyDatepicker, DsyError, DsyFormField, DsyHint, FormField],
  template: \`
    <dsy-form-field label="Delivery date">
      <dsy-datepicker [formField]="fields.deliveryDate" [minDate]="earliestDelivery" />
      <dsy-hint>Choose the date the order should arrive.</dsy-hint>
      @if (fields.deliveryDate().getError('required')?.message; as message) {
        <dsy-error>{{ message }}</dsy-error>
      }
    </dsy-form-field>
  \`,
})
export class DeliveryDateExample {
  readonly earliestDelivery = '2026-11-01';
  readonly order = signal<{ deliveryDate: string | null }>({ deliveryDate: null });
  readonly fields = form(this.order, (path) => {
    required(path.deliveryDate, { message: 'Choose a delivery date.' });
  });
}
`,
    },
  ],
} satisfies ComponentDocumentationContent;
