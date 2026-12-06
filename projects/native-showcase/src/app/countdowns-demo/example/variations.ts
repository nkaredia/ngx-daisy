import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyCountdown } from '@ngx-daisy/native/countdown';

@Component({
  selector: 'app-countdowns-variations',
  standalone: true,
  imports: [DsyCountdown],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout columns="*,auto,*" class="rounded-box bg-base-200 p-3">
      <Label dsyCountdown [value]="4" label="4 minutes" col="0"></Label>
      <Label text=":" col="1" verticalAlignment="middle" accessibilityHidden="true"></Label>
      <Label dsyCountdown [value]="27" label="27 seconds" col="2"></Label>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeCountdownsVariations {}
