import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { DsyDatepicker } from '@ngx-daisy/native/datepicker';
import { DsyFormField } from '@ngx-daisy/native/form-field';

@Component({
  selector: 'app-datepickers-variations',
  standalone: true,
  imports: [DsyDatepicker, DsyFormField, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyFormField label="Return date" hint="Select the day you will return.">
      <GridLayout dsyDatepicker [formField]="fields.date" startAt="2026-12-10" />
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeDatepickersVariations {
  private readonly dates = signal<{ date: string | null }>({ date: null });
  readonly fields = form(this.dates, (path) =>
    required(path.date, { message: 'Choose a return date.' }),
  );
}
