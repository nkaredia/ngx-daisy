import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyTextRotate } from '@ngx-daisy/native/text-rotate';

@Component({
  selector: 'app-text-rotate-variations',
  standalone: true,
  imports: [DsyTextRotate],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <Label
      dsyTextRotate
      class="rounded-box bg-base-200 p-4"
      [items]="['Design review', 'Ready for production']"
      [activeIndex]="1"
    ></Label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeTextRotateVariations {}
