import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyStatus } from '@ngx-daisy/native/status';

@Component({
  selector: 'app-status-incident-example',
  standalone: true,
  imports: [DsyStatus],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout columns="auto, *">
      <GridLayout dsyStatus dsyColor="error" />
      <Label col="1" text="Payment service offline" class="ml-3" textWrap="true"></Label>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeIncidentStatusExample {}
