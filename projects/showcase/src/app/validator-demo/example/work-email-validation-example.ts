import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { email, form, FormField, required } from '@angular/forms/signals';
import { DsyError, DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyValidator } from '@ngx-daisy/cdk/validator';

@Component({
  selector: 'demo-work-email-validation-example',
  imports: [FormField, DsyFormField, DsyHint, DsyError, DsyInput, DsyValidator],
  host: { class: 'block min-w-0 w-full max-w-sm' },
  template: `
    <dsy-form-field label="Work email">
      <input dsyInput dsyValidator type="email" autocomplete="email" [formField]="fields.email" />
      <dsy-hint>For example, you@example.com.</dsy-hint>
      @if (fields.email().errors()[0]; as error) {
        <dsy-error>{{ error.message }}</dsy-error>
      }
    </dsy-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class WorkEmailValidationExample {
  protected readonly account = signal({ email: '' });
  protected readonly fields = form(this.account, (path) => {
    required(path.email, { message: 'Enter your work email.' });
    email(path.email, { message: 'Include the domain, for example you@example.com.' });
  });
}
