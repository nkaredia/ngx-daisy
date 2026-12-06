import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyList, DsyListRow } from '@ngx-daisy/native/list';

@Component({
  selector: 'app-list-deliveries-example',
  standalone: true,
  imports: [DsyList, DsyListRow],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyList>
      <GridLayout dsyListRow>
        <Label text="Poster print" textWrap="true"></Label>
        <Label dsyListTrailing text="Shipped" textWrap="true"></Label>
      </GridLayout>
      <GridLayout dsyListRow [divider]="false">
        <Label text="Swatch sample" textWrap="true"></Label>
        <Label dsyListTrailing text="Packing" textWrap="true"></Label>
      </GridLayout>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeDeliveriesListExample {}
