import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import type { DsyButtonColor } from '@ngx-daisy/core/button';
import { bindNativeButtonFeedback } from '@ngx-daisy/native/motion';
import { Utils, type EventData } from '@nativescript/core';

/** A real native button with link traits, for app navigation or an OS URL action. */
@Component({
  selector: 'Button[dsyLink]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: '',
  styleUrl: './link.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    '[text]': 'text()',
    '[isEnabled]': '!disabled()',
    '[accessibilityLabel]': 'accessibilityLabel() || text()',
    '[accessibilityState]': 'disabled() ? "disabled" : active() ? "selected" : null',
    accessibilityRole: 'link',
    accessible: 'true',
    '[androidElevation]': '0',
    '[androidDynamicElevationOffset]': '0',
    '(tap)': 'activate($event)',
  },
})
export class DsyLink {
  readonly text = input('');
  readonly color = input<DsyButtonColor>(undefined, { alias: 'dsyColor' });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly active = input(false, { transform: booleanAttribute });
  readonly underline = input(true, { transform: booleanAttribute });
  readonly accessibilityLabel = input('');
  /** Optional URL passed to the native operating system. */
  readonly href = input('');
  /** An accepted native press. Use this to navigate within the app. */
  readonly pressed = output<EventData>();
  /** The operating system could not open the specified URL. */
  readonly openFailed = output<string>();
  private readonly destroy = inject(DestroyRef);
  protected readonly classes = computed(() =>
    [
      'dsy-native-link',
      this.color() ? `dsy-native-link-${this.color()}` : '',
      this.underline() || this.active() ? 'dsy-native-link-underlined' : '',
      this.disabled() ? 'dsy-native-link-disabled' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  constructor() {
    bindNativeButtonFeedback(() => !this.disabled());
  }

  protected activate(event: unknown): void {
    if (this.disabled()) return;
    const url = this.href().trim();
    if (url) {
      const reportFailure = () => {
        if (!this.destroy.destroyed) this.openFailed.emit(url);
      };
      void Utils.openUrlAsync(url).then((opened) => {
        if (!opened) reportFailure();
      }, reportFailure);
    }
    this.pressed.emit(event as EventData);
  }
}
