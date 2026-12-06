import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyJoin, DsyJoinItem } from '@ngx-daisy/native/join';

@Component({
  selector: 'app-joins-variations',
  standalone: true,
  imports: [DsyButton, DsyJoin, DsyJoinItem],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyJoin orientation="vertical">
      <Button
        dsyButton
        dsyJoinItem
        dsyLayout="block"
        variant="outline"
        text="Request changes"
      ></Button>
      <Button
        dsyButton
        dsyJoinItem
        dsyLayout="block"
        variant="outline"
        text="Approve review"
      ></Button>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeJoinsVariations {}
