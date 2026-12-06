import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyRating } from '@ngx-daisy/native/rating';

@Component({
  selector: 'app-ratings-variations',
  standalone: true,
  imports: [DsyRating],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <Label text="Read-only community score" class="font-semibold mb-2"></Label>
    <StackLayout dsyRating label="Community score" [value]="4.5" half readonly></StackLayout>
    <Label text="Rate a favorite recipe" class="font-semibold mt-4 mb-2"></Label>
    <StackLayout
      dsyRating
      label="Recipe rating"
      shape="heart"
      dsyColor="secondary"
      allowClear
    ></StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeRatingsVariations {}
