import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyMockupCode, DsyCodeLine } from '@ngx-daisy/native/mockup-code';

@Component({
  selector: 'app-code-mockups-variation',
  standalone: true,
  imports: [DsyMockupCode, DsyCodeLine],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyMockupCode>
      <GridLayout dsyCodeLine="$"
        ><Label text="yarn test:native" textWrap="true"></Label
      ></GridLayout>
      <GridLayout dsyCodeLine=""
        ><Label text="All tests passed" textWrap="true"></Label
      ></GridLayout>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeCodeMockupVariation {}
