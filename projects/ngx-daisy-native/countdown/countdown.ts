import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  numberAttribute,
} from '@angular/core';
import type { DsyButtonSize } from '@ngx-daisy/core/button';

export type DsyCountdownAnnouncement = 'off' | 'polite' | 'assertive';

/** Displays the latest value supplied by the application. */
@Component({
  selector: 'Label[dsyCountdown]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: '',
  styleUrl: './countdown.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    '[text]': 'display()',
    '[accessibilityLabel]': 'label() || display()',
    '[accessibilityLiveRegion]': 'announcement() === "off" ? "none" : announcement()',
    accessibilityRole: 'staticText',
  },
})
export class DsyCountdown {
  readonly value = input(0, { transform: numberAttribute });
  /** Minimum number of displayed digits. */
  readonly digits = input(2, { transform: numberAttribute });
  readonly size = input<DsyButtonSize>('md');
  /** Optional complete native accessibility label, such as "8 seconds remaining". */
  readonly label = input('');
  readonly announcement = input<DsyCountdownAnnouncement>('off');

  protected readonly display = computed(() => {
    const value = this.value();
    const digits = this.digits();
    const number = Number.isFinite(value)
      ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.trunc(value)))
      : 0;
    const width = Number.isFinite(digits) ? Math.min(20, Math.max(1, Math.trunc(digits))) : 2;
    return String(number).padStart(width, '0');
  });

  protected readonly classes = computed(
    () => `dsy-native-countdown dsy-native-countdown-${this.size()}`,
  );
}
