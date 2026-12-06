import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyIndicator, DsyIndicatorItem } from '@ngx-daisy/native/indicator';

@Component({
  selector: 'app-indicators-variations',
  standalone: true,
  imports: [DsyIndicator, DsyIndicatorItem],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyIndicator>
      <Label text="Maya is online" class="rounded-box bg-base-200 px-5 py-3"></Label>
      <ContentView
        dsyIndicatorItem
        decorative
        class="m-1 size-3 rounded-full bg-success"
      ></ContentView>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeIndicatorsVariations {}
