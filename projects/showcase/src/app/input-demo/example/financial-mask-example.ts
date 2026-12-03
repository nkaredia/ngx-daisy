import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { cardNumberMask } from '@ngx-daisy/cdk/input-mask/card-number';
import { ibanMask } from '@ngx-daisy/cdk/input-mask/iban';

@Component({
  selector: 'demo-financial-mask-example',
  imports: [DsyFormField, DsyHint, DsyInput, DsyInputMask, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'block w-full min-w-0' },
  template: `
    <div class="grid gap-3 @min-[32rem]:grid-cols-2">
      <dsy-form-field label="Example IBAN" class="min-w-0">
        <input
          dsyInput
          id="financial-mask-demo-iban"
          type="text"
          autocomplete="off"
          autocapitalize="characters"
          spellcheck="false"
          [dsyInputMask]="iban"
          [formField]="fields.iban"
          class="w-full"
        />
        <dsy-hint>
          Try <code class="wrap-anywhere">GB29NWBK60161331926819</code> (UK) or
          <code class="wrap-anywhere">NO9386011117947</code> (Norway).
        </dsy-hint>
      </dsy-form-field>
      <dsy-form-field label="Test card number" class="min-w-0">
        <input
          dsyInput
          id="financial-mask-demo-card"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          spellcheck="false"
          [dsyInputMask]="cardNumber"
          [formField]="fields.cardNumber"
          class="w-full"
        />
        <dsy-hint>
          Try <code class="wrap-anywhere">4242424242424242</code> (Visa) or
          <code class="wrap-anywhere">378282246310005</code> (American Express).
        </dsy-hint>
      </dsy-form-field>
    </div>
  `,
})
export class FinancialMaskExample {
  protected readonly iban = ibanMask();
  protected readonly cardNumber = cardNumberMask();
  private readonly model = signal({ iban: '', cardNumber: '' });
  protected readonly fields = form(this.model);
}
