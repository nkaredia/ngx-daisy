import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyHover3d } from '@ngx-daisy/native/hover-3d';

@Component({
  selector: 'app-hover-3d-variations',
  standalone: true,
  imports: [DsyHover3d],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyHover3d [angle]="6" tilted>
      <Label text="Studio membership" class="p-4 text-center font-semibold"></Label>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeHover3dVariations {}
