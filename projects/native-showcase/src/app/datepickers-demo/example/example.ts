import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { DsyDatepicker } from '@ngx-daisy/native/datepicker';
import type { DsyButtonColor, DsyButtonSize } from '@ngx-daisy/core/button';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-datepickers-preview',
  standalone: true,
  imports: [DsyDatepicker],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeDatepickersPreview {
  readonly values = input<PlaygroundValues>([]);
  readonly initialDate = computed(() => this.setting<string | null>('value', '2026-12-10'));
  readonly date = linkedSignal(this.initialDate);
  readonly size = computed(() => this.setting<DsyButtonSize>('size', 'md'));
  readonly color = computed(() => this.setting<DsyButtonColor | undefined>('color', undefined));

  protected setting<T extends PlaygroundValue>(name: string, fallback: T): T {
    const values = this.values()[0];
    return values && Object.hasOwn(values, name) ? (values[name] as T) : fallback;
  }
}
