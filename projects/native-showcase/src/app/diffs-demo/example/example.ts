import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { DsyDiff, DsyDiffAfter, DsyDiffBefore } from '@ngx-daisy/native/diff';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-native-diff-preview',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  imports: [DsyDiff, DsyDiffAfter, DsyDiffBefore],
  templateUrl: './example.html',
  styleUrl: './example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeDiffPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly position = linkedSignal(computed(() => this.setting('position', 50)));

  protected setting<T>(property: string, fallback: T): T {
    return (this.values()[0]?.[property] ?? fallback) as T;
  }
}
