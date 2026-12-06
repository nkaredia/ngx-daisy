import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyRadialProgress } from '@ngx-daisy/native/radial-progress';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-radial-progress-preview',
  standalone: true,
  imports: [DsyButton, DsyRadialProgress],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeRadialProgressPreview {
  readonly values = input<PlaygroundValues>([]);
  private readonly initial = computed(() => this.setting<number>('value', 72));
  protected readonly value = linkedSignal(this.initial);

  protected setting<T extends PlaygroundValue>(name: string, fallback: T): T {
    const values = this.values()[0];
    return values && Object.hasOwn(values, name) ? (values[name] as T) : fallback;
  }
}
