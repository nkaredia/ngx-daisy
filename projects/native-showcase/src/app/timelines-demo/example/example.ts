import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import type { DsyButtonColor } from '@ngx-daisy/core/button';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyTimeline, DsyTimelineItem, type DsyTimelineState } from '@ngx-daisy/native/timeline';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-timelines-preview',
  standalone: true,
  imports: [DsyTimeline, DsyTimelineItem, DsyButton, NgTemplateOutlet],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeTimelinesPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly orientation = computed(() =>
    this.values()[0]?.['orientation'] === 'horizontal' ? 'horizontal' : 'vertical',
  );
  private readonly initialState = computed(() =>
    this.setting<DsyTimelineState>('state', 'current'),
  );
  protected readonly shipmentState = linkedSignal(this.initialState);

  protected color(): DsyButtonColor | undefined {
    return this.setting<DsyButtonColor | undefined>('color', undefined);
  }

  protected setting<T extends PlaygroundValue>(property: string, fallback: T): T {
    const values = this.values()[1];
    return values && Object.hasOwn(values, property) ? (values[property] as T) : fallback;
  }
}
