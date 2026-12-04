import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { DsyAutocomplete } from '@ngx-daisy/cdk/autocomplete';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';

@Component({
  selector: 'demo-visit-time',
  imports: [DsyAutocomplete, DsyFormField, DsyHint, FormField],
  host: { class: 'block w-full max-w-sm' },
  template: `
    <dsy-form-field label="Studio tour start">
      <dsy-autocomplete
        [formField]="fields.start"
        mode="time"
        locale="en-US"
        minTime="09:00"
        maxTime="16:00"
        [interval]="30"
      />
      <dsy-hint>Choose a time or type it, for example 2:30 PM.</dsy-hint>
    </dsy-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class VisitTimeExample {
  protected readonly fields = form(signal<{ start: string | null }>({ start: '13:30' }));
}
