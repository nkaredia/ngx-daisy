import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { dateMask } from '@ngx-daisy/core/input-mask/date';
import { DsyMaskedInput, type DsyInputMaskValueMode } from '@ngx-daisy/native/input-mask';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-native-masking-preview',
  standalone: true,
  imports: [DsyMaskedInput],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  styleUrl: './example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeMaskingPreview {
  readonly values = input<PlaygroundValues>([]);
  readonly dateMask = dateMask();
  readonly mode = computed<DsyInputMaskValueMode>(() => {
    const mode = this.setting('mode', 'formatted');
    return mode === 'raw' || mode === 'typed' ? mode : 'formatted';
  });
  readonly date = linkedSignal<DsyInputMaskValueMode, string | Date | null>({
    source: this.mode,
    computation: (mode) => (mode === 'typed' ? null : ''),
  });
  readonly storedLabel = computed(() => {
    const value = this.date();
    if (value instanceof Date) return value.toISOString();
    return value || (value === null ? 'null' : 'Empty');
  });

  protected setting(property: string, fallback?: any): any {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? values[property] : fallback;
  }
}
