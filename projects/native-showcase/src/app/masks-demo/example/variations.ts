import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyMask } from '@ngx-daisy/native/mask';

@Component({
  selector: 'app-masks-variation',
  standalone: true,
  imports: [DsyMask],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout columns="*, *, *">
      <StackLayout
        dsyMask
        shape="hexagon"
        col="0"
        class="h-14 w-14 bg-primary"
        accessibilityHidden="true"
      ></StackLayout>
      <StackLayout
        dsyMask
        shape="heart"
        col="1"
        class="h-14 w-14 bg-accent"
        accessibilityHidden="true"
      ></StackLayout>
      <StackLayout
        dsyMask
        shape="star"
        col="2"
        class="h-14 w-14 bg-secondary"
        accessibilityHidden="true"
      ></StackLayout>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeMaskVariation {}
