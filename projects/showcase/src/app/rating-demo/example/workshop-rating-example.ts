import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyFormField } from '@ngx-daisy/cdk/form-field';
import { DsyRating } from '@ngx-daisy/cdk/rating';

@Component({
  selector: 'demo-workshop-rating-example',
  imports: [FormField, DsyFormField, DsyRating],
  host: { class: 'block min-w-0 w-full max-w-sm' },
  template: `
    <dsy-form-field label="Workshop rating">
      <dsy-rating [formField]="fields.score" />
    </dsy-form-field>
    <p class="mt-3 text-sm">Selected: {{ review().score }} out of 5</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class WorkshopRatingExample {
  protected readonly review = signal<{ score: number | null }>({ score: 3 });
  protected readonly fields = form(this.review);
}
