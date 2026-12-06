import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyStat, DsyStatDesc, DsyStatTitle, DsyStatValue } from '@ngx-daisy/native/stat';

@Component({
  selector: 'app-stat-availability-example',
  standalone: true,
  imports: [DsyStat, DsyStatTitle, DsyStatValue, DsyStatDesc],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyStat>
      <Label dsyStatTitle text="Service availability"></Label>
      <Label dsyStatValue text="99.96%"></Label>
      <Label dsyStatDesc text="Over the last 30 days"></Label>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeAvailabilityStatExample {}
