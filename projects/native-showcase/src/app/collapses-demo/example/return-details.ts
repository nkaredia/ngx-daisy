import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyCollapse } from '@ngx-daisy/native/collapse';

@Component({
  selector: 'app-return-details',
  standalone: true,
  imports: [DsyCollapse],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout
      dsyCollapse
      title="Return policy"
      trigger="button"
      openLabel="Show"
      closeLabel="Hide"
      indicator="plus"
    >
      <Label text="Return unopened items within 30 days of delivery." textWrap="true"></Label>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeReturnDetailsExample {}
