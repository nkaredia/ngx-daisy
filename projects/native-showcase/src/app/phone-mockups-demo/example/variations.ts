import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyMockupPhone } from '@ngx-daisy/native/mockup-phone';

@Component({
  selector: 'app-phone-mockups-variation',
  standalone: true,
  imports: [DsyMockupPhone],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyMockupPhone>
      <Label text="Account ready" class="rounded-box bg-base-200 p-4" textWrap="true"></Label>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativePhoneMockupVariation {}
