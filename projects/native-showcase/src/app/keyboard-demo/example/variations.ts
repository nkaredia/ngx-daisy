import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyKbd, DsyKbdGroup } from '@ngx-daisy/native/kbd';

@Component({
  selector: 'app-keyboard-variations',
  standalone: true,
  imports: [DsyKbd, DsyKbdGroup],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout>
      <Label dsyKbd text="Esc" label="Escape" class="mb-3 self-start"></Label>
      <FlexboxLayout dsyKbdGroup label="Shift and Enter">
        <Label dsyKbd text="Shift"></Label>
        <Label text="+" class="mr-1" accessibilityHidden="true"></Label>
        <Label dsyKbd text="Enter"></Label>
      </FlexboxLayout>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeKeyboardVariations {}
