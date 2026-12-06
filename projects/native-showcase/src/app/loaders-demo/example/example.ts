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
import {
  DsyLoader,
  type DsyLoaderAnimation,
  type DsyLoaderColor,
  type DsyLoaderPlacement,
  type DsyLoaderSize,
  type DsyLoaderSpeed,
  type DsyLoaderVariant,
} from '@ngx-daisy/native/loader';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-loaders-preview',
  standalone: true,
  imports: [DsyButton, DsyLoader],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeLoadersPreview {
  readonly values = input<PlaygroundValues>([]);
  readonly variant = computed(() => this.value<DsyLoaderVariant>('variant', 'spinner'));
  readonly placement = computed(() => this.value<DsyLoaderPlacement>('placement', 'inline'));
  readonly size = computed(() => this.value<DsyLoaderSize>('size', 'md'));
  readonly color = computed(() => this.value<DsyLoaderColor>('color', 'primary'));
  readonly animation = computed(() => this.value<DsyLoaderAnimation>('animation', 'auto'));
  readonly speed = computed(() => this.value<DsyLoaderSpeed>('speed', 'normal'));
  readonly label = computed(() => this.value('label', 'Syncing your workspace'));
  readonly showLabel = computed(() => this.value<boolean>('showLabel', true));
  readonly indicatorClass = computed(() => this.value('indicatorClass', ''));
  readonly labelClass = computed(() => this.value('labelClass', ''));
  private readonly configuredActive = computed(() => this.value<boolean>('active', true));
  private readonly configuredProgress = computed(() => this.value<number | null>('value', null));
  readonly active = linkedSignal(this.configuredActive);
  readonly progress = linkedSignal(this.configuredProgress);
  readonly canMeasure = computed(() => this.variant() === 'bar' || this.variant() === 'ring');

  private value<T extends PlaygroundValue>(key: string, fallback: T): T {
    const values = this.values()[0];
    return values && Object.hasOwn(values, key) ? (values[key] as T) : fallback;
  }
}
