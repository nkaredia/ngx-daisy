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
import { DsyMegamenu, DsyMegamenuItem } from '@ngx-daisy/native/megamenu';
import { DsyButton } from '@ngx-daisy/native/button';
import type { DsyButtonSize } from '@ngx-daisy/core/button';
import type { DsyMegamenuWidth } from '@ngx-daisy/native/megamenu';

import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-megamenus-preview',
  standalone: true,
  imports: [DsyMegamenu, DsyMegamenuItem, DsyButton],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeMegamenuPreview {
  readonly values = input<PlaygroundValues>([]);
  private readonly initial = computed(() => this.value<number | null>('activeIndex', null));
  protected readonly active = linkedSignal(this.initial);
  protected readonly page = signal('Explore the workspace');
  protected readonly size = computed(() => this.value<DsyButtonSize>('size', 'sm'));
  protected readonly width = computed(() => this.value<DsyMegamenuWidth>('panelWidth', 'wide'));

  protected value<T extends PlaygroundValue>(property: string, fallback: T): T {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? (values[property] as T) : fallback;
  }
}
