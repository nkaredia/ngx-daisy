import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyOtp } from '@ngx-daisy/cdk/otp';

@Component({
  selector: 'demo-pickup-code-example',
  imports: [FormField, DsyFormField, DsyHint, DsyOtp],
  host: { class: 'block min-w-0 w-full max-w-sm' },
  template: `
    <dsy-form-field label="Pickup code">
      <dsy-otp [length]="4" [formField]="fields.code" />
      <dsy-hint>Type or paste the four digits from your pickup message.</dsy-hint>
    </dsy-form-field>
    <p class="mt-3 text-sm" role="status">
      {{ pickup().code?.length === 4 ? 'Code ready to check.' : '' }}
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class PickupCodeExample {
  protected readonly pickup = signal<{ code: string | null }>({ code: '' });
  protected readonly fields = form(this.pickup);
}
