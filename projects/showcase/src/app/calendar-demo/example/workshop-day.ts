import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { DsyCalendar, DsyDateAdapter } from '@ngx-daisy/cdk/calendar';

@Component({
  selector: 'demo-workshop-day',
  imports: [DsyCalendar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="grid justify-items-center gap-3">
      <dsy-calendar
        aria-label="Workshop day"
        startAt="2026-12-01"
        min="2026-12-08"
        max="2026-12-12"
        [(value)]="day"
      />
      <p class="text-sm" role="status">Workshop day: {{ dayLabel() }}</p>
    </div>
  `,
})
export class WorkshopDay {
  private readonly dates = inject(DsyDateAdapter);
  protected readonly day = signal<string | null>('2026-12-08');
  protected readonly dayLabel = computed(() => {
    const day = this.day();
    return day ? this.dates.format(day, { dateStyle: 'medium' }) : 'Choose a day';
  });
}
