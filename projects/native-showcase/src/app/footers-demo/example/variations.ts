import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyFooter, DsyFooterTitle } from '@ngx-daisy/native/footer';

@Component({
  selector: 'app-footers-variation',
  standalone: true,
  imports: [DsyFooter, DsyFooterTitle],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <FlexboxLayout dsyFooter [center]="true">
      <Label dsyFooterTitle text="Redwood Studio"></Label>
      <Label text="Design tools for teams" textWrap="true"></Label>
    </FlexboxLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeFooterVariation {}
