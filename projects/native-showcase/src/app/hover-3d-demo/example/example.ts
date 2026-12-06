import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyHover3d } from '@ngx-daisy/native/hover-3d';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-hover-3d-preview',
  standalone: true,
  imports: [DsyButton, DsyHover3d],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeHover3dPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly tilted = linkedSignal(
    computed(() => this.setting<boolean>('tilted', false) === true),
  );
  protected readonly opened = signal(false);

  protected toggle(): void {
    this.tilted.update((tilted) => !tilted);
  }

  protected setting<T extends PlaygroundValue>(name: string, fallback: T): T {
    const group = this.values()[0];
    return group && Object.hasOwn(group, name) ? (group[name] as T) : fallback;
  }
}
