import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';
import { DsyStat, DsyStatDesc, DsyStatTitle, DsyStatValue, DsyStats } from '@ngx-daisy/native/stat';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-stats-preview',
  standalone: true,
  imports: [DsyStat, DsyStats, DsyStatTitle, DsyStatValue, DsyStatDesc],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeStatsPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly orientation = computed(
    () =>
      (this.values()[0]?.['orientation'] as 'horizontal' | 'vertical' | undefined) ?? 'horizontal',
  );
}
