import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyMockupWindow } from '@ngx-daisy/native/mockup-window';

@Component({
  selector: 'app-window-mockups-variation',
  standalone: true,
  imports: [DsyMockupWindow],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyMockupWindow title="Activity">
      <Label text="No new updates" class="p-4" textWrap="true"></Label>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeWindowMockupVariation {}
