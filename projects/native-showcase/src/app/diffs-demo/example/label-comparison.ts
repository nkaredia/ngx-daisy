import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyDiff, DsyDiffAfter, DsyDiffBefore } from '@ngx-daisy/native/diff';

@Component({
  selector: 'app-native-diff-label-example',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  imports: [DsyDiff, DsyDiffAfter, DsyDiffBefore],
  template: `
    <StackLayout
      dsyDiff
      [stageHeight]="110"
      label="Compare the print label styles"
      beforeLabel="Standard"
      afterLabel="Priority"
      beforeDescription="Neutral label and regular type"
      afterDescription="Accent label and bold type"
    >
      <GridLayout dsyDiffBefore class="bg-base-200 text-base-content">
        <Label text="Warehouse B" horizontalAlignment="center" verticalAlignment="middle"></Label>
      </GridLayout>
      <GridLayout dsyDiffAfter class="bg-accent text-accent-content">
        <Label
          text="Warehouse B"
          class="font-bold"
          horizontalAlignment="center"
          verticalAlignment="middle"
        ></Label>
      </GridLayout>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeDiffLabelExample {}
