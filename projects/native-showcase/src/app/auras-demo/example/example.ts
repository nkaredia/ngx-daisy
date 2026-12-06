import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import type { DsyButtonSize } from '@ngx-daisy/core/button';
import { DsyAura, type DsyAuraPreset } from '@ngx-daisy/native/aura';
import { DsyButton } from '@ngx-daisy/native/button';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-auras-preview',
  standalone: true,
  imports: [DsyAura, DsyButton],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeAurasPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly approved = signal(false);

  protected preset(): DsyAuraPreset {
    return this.setting<DsyAuraPreset>('preset', 'holo');
  }

  protected size(): DsyButtonSize {
    return this.setting<DsyButtonSize>('size', 'md');
  }

  protected setting<T extends PlaygroundValue>(name: string, fallback: T): T {
    const group = this.values()[0];
    return group && Object.hasOwn(group, name) ? (group[name] as T) : fallback;
  }
}
