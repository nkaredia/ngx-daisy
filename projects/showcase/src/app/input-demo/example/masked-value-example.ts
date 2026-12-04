import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { currencyMask } from '@ngx-daisy/cdk/input-mask/currency';
import { dateMask } from '@ngx-daisy/cdk/input-mask/date';
import { DsyInputMaskValue } from '@ngx-daisy/cdk/input-mask/forms';
import { patternMask } from '@ngx-daisy/cdk/input-mask/pattern';

@Component({
  selector: 'demo-masked-value-example',
  imports: [DsyButton, DsyFormField, DsyHint, DsyInput, DsyInputMask, DsyInputMaskValue, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'block w-full min-w-0' },
  template: `
    <div class="grid gap-3 @min-[32rem]:grid-cols-2 @min-[45rem]:grid-cols-3">
      <div class="min-w-0">
        <dsy-form-field label="Shipment code">
          <input
            dsyInput
            id="masked-value-demo-code"
            type="text"
            autocomplete="off"
            autocapitalize="characters"
            spellcheck="false"
            [dsyInputMask]="shipmentCode"
            dsyInputMaskValue="raw"
            [formField]="fields.code"
            class="w-full"
          />
          <dsy-hint>Try AB1234. The display adds a hyphen.</dsy-hint>
        </dsy-form-field>
        <p class="mt-1 text-xs">
          Raw form value
          <code class="wrap-anywhere rounded-field bg-base-200 px-1">{{
            model().code || '""'
          }}</code>
        </p>
      </div>
      <div class="min-w-0">
        <dsy-form-field label="Charge in euros">
          <input
            dsyInput
            id="masked-value-demo-amount"
            type="text"
            inputmode="decimal"
            lang="de-DE"
            autocomplete="off"
            [dsyInputMask]="euros"
            dsyInputMaskValue="typed"
            [formField]="fields.amount"
            class="w-full"
          />
          <dsy-hint>Try 1234,56. The form stores euros as a number.</dsy-hint>
        </dsy-form-field>
        <p class="mt-1 text-xs">
          Number form value
          <code class="wrap-anywhere rounded-field bg-base-200 px-1">{{
            model().amount ?? 'null'
          }}</code>
        </p>
      </div>
      <div class="min-w-0">
        <dsy-form-field label="Dispatch date">
          <input
            dsyInput
            id="masked-value-demo-date"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            [dsyInputMask]="isoDate"
            dsyInputMaskValue="typed"
            [formField]="fields.dispatchDate"
            class="w-full"
          />
          <dsy-hint>Try 20240229. A complete date becomes a Date at midnight UTC.</dsy-hint>
        </dsy-form-field>
        <p class="mt-1 text-xs">
          Date form value
          <code class="wrap-anywhere rounded-field bg-base-200 px-1">{{
            model().dispatchDate?.toISOString() ?? 'null'
          }}</code>
        </p>
      </div>
    </div>
    <div class="mt-3 flex flex-wrap gap-2">
      <button dsyButton type="button" size="sm" variant="outline" (click)="loadExample()">
        Load example values
      </button>
      <button dsyButton type="button" size="sm" variant="ghost" (click)="clear()">
        Clear fields
      </button>
    </div>
  `,
})
export class MaskedValueExample {
  protected readonly shipmentCode = patternMask({ pattern: 'AA-####' });
  protected readonly euros = currencyMask({ locale: 'de-DE', currency: 'EUR' });
  protected readonly isoDate = dateMask();
  protected readonly model = signal<{
    code: string;
    amount: number | null;
    dispatchDate: Date | null;
  }>({ code: '', amount: null, dispatchDate: null });
  protected readonly fields = form(this.model);

  protected loadExample(): void {
    this.model.set({
      code: 'AB1234',
      amount: 1234.56,
      dispatchDate: new Date('2024-02-29T00:00:00Z'),
    });
  }

  protected clear(): void {
    this.fields().reset({ code: '', amount: null, dispatchDate: null });
  }
}
