import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyMegamenu, DsyMegamenuItem } from '@ngx-daisy/native/megamenu';

@Component({
  selector: 'app-megamenus-variation',
  standalone: true,
  imports: [DsyMegamenu, DsyMegamenuItem],
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <GridLayout dsyMegamenu label="Help menu" [vertical]="true" size="sm">
      <ng-template dsyMegamenuItem="Help and support">
        <Label text="Contact the team for help with your workspace." textWrap="true"></Label>
      </ng-template>
      <ng-template dsyMegamenuItem="Service history">
        <Label text="View the history of planned maintenance." textWrap="true"></Label>
      </ng-template>
    </GridLayout>
  `,
})
export class NativeMegamenuVariation {}
