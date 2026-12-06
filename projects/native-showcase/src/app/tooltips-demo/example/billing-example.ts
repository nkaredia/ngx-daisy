import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyTooltip } from '@ngx-daisy/native/tooltip';

@Component({
  selector: 'app-native-billing-tooltip-example',
  standalone: true,
  imports: [DsyButton, DsyTooltip],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout>
      <Label text="Billing cycle" class="font-semibold mb-2"></Label>
      <Button
        dsyButton
        text="How renewals work"
        variant="outline"
        horizontalAlignment="left"
        dsyTooltip="Your next payment is collected on the first day of the billing cycle."
        position="bottom"
        align="start"
        tooltipColor="info"
      ></Button>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeBillingTooltipExample {}
