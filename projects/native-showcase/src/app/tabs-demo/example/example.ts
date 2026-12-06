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
import type { DsyButtonSize } from '@ngx-daisy/core/button';
import { DsyInput } from '@ngx-daisy/native/input';
import {
  DsyTab,
  DsyTabPanel,
  DsyTabs,
  type DsyTabOrientation,
  type DsyTabPlacement,
  type DsyTabVariant,
} from '@ngx-daisy/native/tabs';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-tabs-preview',
  standalone: true,
  imports: [DsyTab, DsyTabPanel, DsyTabs, DsyInput],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeTabsPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly name = signal('Maya Chen');
  protected readonly index = linkedSignal(computed(() => this.setting<number>('selectedIndex', 0)));
  protected readonly selected = linkedSignal(
    computed(() => this.setting<string | undefined>('selectedValue', 'profile')),
  );
  protected readonly orientation = computed(() =>
    this.setting<DsyTabOrientation>('orientation', 'horizontal'),
  );
  protected readonly placement = computed(() => this.setting<DsyTabPlacement>('placement', 'top'));
  protected readonly variant = computed(() => this.setting<DsyTabVariant>('variant', 'box'));
  protected readonly size = computed(() => this.setting<DsyButtonSize>('size', 'md'));

  protected setting<T extends PlaygroundValue>(name: string, fallback: T): T {
    const group = this.values()[0];
    return group && Object.hasOwn(group, name) ? (group[name] as T) : fallback;
  }
}
