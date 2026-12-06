import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyDock, DsyDockItem } from '@ngx-daisy/native/dock';
import { DsyButton } from '@ngx-daisy/native/button';

@Component({
  selector: 'app-docks-variation',
  standalone: true,
  imports: [DsyDock, DsyDockItem, DsyButton],
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <GridLayout dsyDock columns="*, *" label="Workspace destinations" size="sm">
      <Button dsyButton dsyDockItem col="0" text="Boards" variant="ghost" [active]="true"></Button>
      <Button dsyButton dsyDockItem col="1" text="Members" variant="ghost"></Button>
    </GridLayout>
  `,
})
export class NativeDockVariation {}
