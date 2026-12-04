import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { DsyAutocomplete } from '@ngx-daisy/cdk/autocomplete';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyError, DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';

@Component({
  selector: 'demo-request-category-example',
  standalone: true,
  imports: [DsyAutocomplete, DsyButton, DsyError, DsyFormField, DsyHint, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="grid min-w-0 gap-4">
      <dsy-form-field label="Request category">
        <dsy-autocomplete
          [formField]="fields.category"
          [options]="categories"
          [minQueryLength]="0"
          placeholder="Choose or enter a category"
        />
        <dsy-hint>Suggestions appear when you focus the field.</dsy-hint>
        @if (fields.category().getError('required')?.message; as message) {
          <dsy-error>{{ message }}</dsy-error>
        }
      </dsy-form-field>
      <button
        dsyButton
        variant="outline"
        type="button"
        class="justify-self-start"
        (click)="fields().reset({ category: '' })"
      >
        Reset category
      </button>
    </div>
  `,
})
export class RequestCategoryExample {
  protected readonly categories = [
    { value: 'Account access' },
    { value: 'Billing' },
    { value: 'Device setup' },
    { value: 'Workspace permissions' },
  ];
  private readonly request = signal<{ category: string | null }>({ category: '' });
  protected readonly fields = form(this.request, (path) => {
    required(path.category, { message: 'Enter a request category.' });
  });
}
