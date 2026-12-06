import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyStack, DsyStackItem, type DsyStackPosition } from '@ngx-daisy/native/stack';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-stacks-preview',
  standalone: true,
  imports: [DsyButton, DsyStack, DsyStackItem],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeStacksPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly opened = signal(false);

  protected position(): DsyStackPosition {
    return (this.values()[0]?.['position'] as DsyStackPosition | undefined) ?? 'bottom';
  }

  protected offset(): number {
    return (this.values()[0]?.['offset'] as number | undefined) ?? 8;
  }
}
