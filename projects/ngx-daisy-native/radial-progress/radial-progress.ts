import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  numberAttribute,
} from '@angular/core';
import { DsyLoader, type DsyLoaderColor, type DsyLoaderSize } from '@ngx-daisy/native/loader';

@Component({
  selector: 'GridLayout[dsyRadialProgress]',
  standalone: true,
  imports: [DsyLoader],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './radial-progress.html',
  styleUrl: './radial-progress.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-radial-progress',
    '[rows]': 'small() ? "auto, auto" : "auto"',
    isUserInteractionEnabled: 'false',
  },
})
export class DsyRadialProgress {
  readonly value = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly color = input<DsyLoaderColor>('inherit', { alias: 'dsyColor' });
  readonly size = input<DsyLoaderSize>('lg');
  readonly label = input('Progress');
  readonly showValue = input(true, { transform: booleanAttribute });
  readonly ringClass = input('');
  readonly labelClass = input('');

  protected readonly percent = computed(() => {
    const value = this.value();
    const max = this.max();
    if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return 0;
    return Math.max(0, Math.min(100, (value / max) * 100));
  });
  protected readonly valueText = computed(() => `${Math.round(this.percent())}%`);
  protected readonly small = computed(() => this.size() === 'xs' || this.size() === 'sm');
}
