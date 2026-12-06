import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import {
  DsyIndicator,
  DsyIndicatorItem,
  type DsyIndicatorHorizontal,
  type DsyIndicatorVertical,
} from '@ngx-daisy/native/indicator';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-indicators-preview',
  standalone: true,
  imports: [DsyIndicator, DsyIndicatorItem, DsyButton],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeIndicatorsPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly reviewed = signal(false);

  protected horizontal(): DsyIndicatorHorizontal {
    return (this.values()[1]?.['horizontal'] as DsyIndicatorHorizontal | undefined) ?? 'end';
  }

  protected vertical(): DsyIndicatorVertical {
    return (this.values()[1]?.['vertical'] as DsyIndicatorVertical | undefined) ?? 'top';
  }
}
