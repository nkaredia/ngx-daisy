import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyDateRangePicker, type DsyDateRange } from '@ngx-daisy/cdk/datepicker';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';

@Component({
  selector: 'demo-travel-dates',
  imports: [DsyDateRangePicker, DsyFormField, DsyHint, FormField],
  template: `
    <dsy-form-field label="Trip dates">
      <dsy-date-range-picker
        [formField]="fields.trip"
        startAt="2026-12-01"
        minDate="2026-12-01"
        startView="year"
      />
      <dsy-hint>Choose a month, then set the departure and return dates.</dsy-hint>
    </dsy-form-field>
    @if (model().trip; as trip) {
      <p class="mt-3 text-sm" role="status">Trip dates are {{ trip.start }} to {{ trip.end }}.</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TravelDates {
  protected readonly model = signal<{ trip: DsyDateRange | null }>({ trip: null });
  protected readonly fields = form(this.model);
}
