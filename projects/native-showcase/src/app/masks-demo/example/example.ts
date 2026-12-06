import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
} from '@angular/core';
import { DsyMask } from '@ngx-daisy/native/mask';
import type { DsyMaskHalf, DsyMaskShape } from '@ngx-daisy/native/mask';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-masks-example',
  standalone: true,
  imports: [DsyMask],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeMaskExample {
  readonly values = input<PlaygroundValues>([]);
  protected get shape(): DsyMaskShape {
    return (this.values()[0]?.['shape'] as DsyMaskShape) ?? 'squircle';
  }
  protected get half(): DsyMaskHalf {
    return (this.values()[0]?.['half'] as DsyMaskHalf) ?? 'none';
  }
}
