import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyFileInput } from '@ngx-daisy/cdk/file-input';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';

@Component({
  selector: 'demo-expense-receipt',
  imports: [DsyFileInput, DsyFormField, DsyHint, FormField],
  host: { class: 'block w-full min-w-0 max-w-sm' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <dsy-form-field label="Expense receipt">
      <dsy-file-input accept="application/pdf,image/*" [formField]="fields.receipts" />
      <dsy-hint>Choose one PDF or image.</dsy-hint>
    </dsy-form-field>
    @if (expense().receipts[0]; as receipt) {
      <p class="mt-3 wrap-anywhere text-sm" role="status">Selected: {{ receipt.name }}</p>
    }
  `,
})
export class ExpenseReceipt {
  protected readonly expense = signal<{ receipts: readonly File[] }>({ receipts: [] });
  protected readonly fields = form(this.expense);
}
