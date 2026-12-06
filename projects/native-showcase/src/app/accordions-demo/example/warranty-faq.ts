import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyAccordion } from '@ngx-daisy/native/accordion';
import { DsyCollapse } from '@ngx-daisy/native/collapse';

@Component({
  selector: 'app-warranty-faq',
  standalone: true,
  imports: [DsyAccordion, DsyCollapse],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyAccordion multi>
      <StackLayout dsyCollapse title="Coverage" indicator="plus" class="mb-2">
        <Label
          text="The warranty covers manufacturing defects for one year."
          textWrap="true"
        ></Label>
      </StackLayout>
      <StackLayout dsyCollapse title="Proof of purchase" indicator="plus">
        <Label text="Keep the receipt and the product serial number." textWrap="true"></Label>
      </StackLayout>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeWarrantyFaqExample {}
