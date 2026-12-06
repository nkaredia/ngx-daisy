import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyStatus } from '@ngx-daisy/native/status';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-statuses-preview',
  standalone: true,
  imports: [DsyButton, DsyStatus],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeStatusesPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly degraded = signal(false);

  protected setting<T extends PlaygroundValue>(name: string, fallback: T): T {
    const values = this.values()[0];
    return values && Object.hasOwn(values, name) ? (values[name] as T) : fallback;
  }
}
