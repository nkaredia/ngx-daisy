import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyCalendar } from '@ngx-daisy/native/calendar';

@Component({
  selector: 'app-calendars-variations',
  standalone: true,
  imports: [DsyCalendar],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout
      dsyCalendar
      label="Appointment availability"
      startAt="2026-12-01"
      minDate="2026-12-14"
      maxDate="2026-12-18"
      value="2026-12-17"
      locale="en-GB"
      [firstDayOfWeek]="1"
    >
      <Label
        dsyCalendarFooter
        text="Appointments are available from 14 to 18 December."
        class="m-2 text-sm"
        textWrap="true"
      ></Label>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeCalendarsVariations {}
