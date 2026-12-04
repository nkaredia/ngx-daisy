import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  ViewEncapsulation,
} from '@angular/core';
import { DsyDatepicker } from '@ngx-daisy/cdk/datepicker';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';

type DatepickerExampleValues = Partial<{
  [
    Key in
      | 'value'
      | 'hidden'
      | 'disabled'
      | 'readonly'
      | 'required'
      | 'invalid'
      | 'touched'
      | 'dirty'
      | 'pending'
      | 'name'
      | 'id'
      | 'ariaLabel'
      | 'ariaLabelledBy'
      | 'ariaDescribedBy'
      | 'minDate'
      | 'maxDate'
      | 'startAt'
      | 'startView'
      | 'locale'
      | 'firstDayOfWeek'
      | 'inputClass'
      | 'triggerClass'
      | 'panelClass'
  ]: ReturnType<DsyDatepicker[Key]>;
}>;

@Component({
  selector: 'demo-datepicker-example',
  standalone: true,
  imports: [DsyDatepicker, DsyFormField, DsyHint],
  styleUrl: './datepicker-example.scss',
  templateUrl: './datepicker-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DatepickerExample {
  readonly values = input<readonly DatepickerExampleValues[]>([]);
  protected readonly props = computed(() => this.values()[0] ?? {});
  private readonly requestedDate = computed(() => this.props().value ?? null);
  protected readonly selectedDate = linkedSignal(this.requestedDate);
  protected readonly locale = computed(() => {
    const requested = this.props().locale ?? 'en-US';
    try {
      return new Intl.DateTimeFormat(requested).resolvedOptions().locale;
    } catch {
      return 'en-US';
    }
  });

  protected readonly isDeliveryDay = (date: string): boolean => {
    const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
    return weekday >= 1 && weekday <= 5;
  };
}
