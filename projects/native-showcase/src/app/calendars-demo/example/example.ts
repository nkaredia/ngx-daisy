import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { DsyCalendar, formatDateOnly, parseDateOnly } from '@ngx-daisy/native/calendar';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

const initialVisit = '2026-12-15';

@Component({
  selector: 'app-calendars-preview',
  standalone: true,
  imports: [DsyCalendar],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  styleUrl: './example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeCalendarsPreview {
  readonly values = input<PlaygroundValues>([]);
  private readonly initial = computed(
    () => this.setting<string | null | undefined>('value', initialVisit) ?? null,
  );
  protected readonly visit = linkedSignal(this.initial);
  protected readonly visitSummary = computed(
    () => formatDateOnly(this.visit()) ?? 'Choose a date to continue',
  );
  protected readonly isOpen = (value: string) => {
    const dayOfWeek = parseDateOnly(value)?.getUTCDay();
    return dayOfWeek !== 0 && dayOfWeek !== 6;
  };
  protected readonly closedDayClass = (value: string) =>
    this.isOpen(value) ? '' : 'dsy-studio-closed-day';

  protected setting<T extends PlaygroundValue>(name: string, fallback: T): T {
    const values = this.values()[0];
    return values && Object.hasOwn(values, name) ? (values[name] as T) : fallback;
  }
}
