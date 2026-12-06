import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import type { DsyButtonSize } from '@ngx-daisy/core/button';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyCountdown, type DsyCountdownAnnouncement } from '@ngx-daisy/native/countdown';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-countdowns-preview',
  standalone: true,
  imports: [DsyButton, DsyCountdown],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeCountdownsPreview {
  readonly values = input<PlaygroundValues>([]);
  private readonly initial = computed(() => {
    const value = this.setting('value', 9);
    return Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0;
  });
  protected readonly seconds = linkedSignal(this.initial);
  protected readonly status = computed(
    () => `${this.seconds()} ${this.seconds() === 1 ? 'second' : 'seconds'} remaining`,
  );
  protected readonly size = computed(() => this.setting<DsyButtonSize>('size', 'lg'));
  protected readonly announcement = computed(() =>
    this.setting<DsyCountdownAnnouncement>('announcement', 'off'),
  );

  protected advance(): void {
    this.seconds.update((seconds) => Math.max(0, seconds - 1));
  }

  protected setting<T extends PlaygroundValue>(property: string, fallback: T): T {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? (values[property] as T) : fallback;
  }
}
