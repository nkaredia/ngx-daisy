import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsySelect } from '@ngx-daisy/cdk/select';

@Component({
  selector: 'demo-export-format-example',
  imports: [FormField, DsySelect],
  host: { class: 'block min-w-0 w-full max-w-sm' },
  template: `
    <label class="grid max-w-full gap-2">
      Export format
      <select dsySelect [formField]="fields.format">
        <option value="csv">CSV spreadsheet</option>
        <option value="json">JSON data</option>
        <option value="pdf">PDF report</option>
      </select>
    </label>
    <p class="mt-3 text-sm">Selected format: {{ exportOptions().format.toUpperCase() }}</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ExportFormatExample {
  protected readonly exportOptions = signal({ format: 'csv' });
  protected readonly fields = form(this.exportOptions);
}
