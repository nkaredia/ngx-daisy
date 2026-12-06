import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyDrawer } from '@ngx-daisy/native/drawer';

@Component({
  selector: 'app-drawer-side-example',
  standalone: true,
  imports: [DsyDrawer],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyDrawer [opened]="true" mode="side" [panelWidth]="96" label="Reports navigation">
      <StackLayout dsyDrawerPanel class="p-3">
        <Label text="Reports" class="font-bold" textWrap="true"></Label>
        <Label text="Weekly" class="mt-2" textWrap="true"></Label>
      </StackLayout>
      <StackLayout class="p-3">
        <Label text="Weekly activity" class="font-bold" textWrap="true"></Label>
        <Label text="124 orders shipped" class="mt-2" textWrap="true"></Label>
      </StackLayout>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeSideDrawerExample {}
