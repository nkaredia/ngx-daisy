import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyTab, DsyTabPanel, DsyTabs } from '@ngx-daisy/native/tabs';

@Component({
  selector: 'app-tabs-variations',
  standalone: true,
  imports: [DsyTab, DsyTabPanel, DsyTabs],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyTabs label="Activity view" placement="bottom" variant="border">
      <Button dsyTab text="Daily"></Button>
      <Button dsyTab text="Weekly"></Button>
      <Label dsyTabPanel="0" text="Daily activity" class="p-3"></Label>
      <Label dsyTabPanel="1" text="Weekly activity" class="p-3"></Label>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeTabsVariations {}
