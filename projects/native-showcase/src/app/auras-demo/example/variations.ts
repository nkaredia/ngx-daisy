import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyAura } from '@ngx-daisy/native/aura';

@Component({
  selector: 'app-auras-variations',
  standalone: true,
  imports: [DsyAura],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyAura preset="gold" size="sm" dual>
      <Label text="Milestone reached" class="p-4 text-center font-semibold"></Label>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeAurasVariations {}
