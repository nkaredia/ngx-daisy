import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { DsyFormField } from '@ngx-daisy/native/form-field';
import { DsyInput } from '@ngx-daisy/native/input';
import { DsyValidatorHint } from '@ngx-daisy/native/validator';

@Component({
  selector: 'app-validators-variations',
  standalone: true,
  imports: [DsyFormField, DsyInput, DsyValidatorHint, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyFormField label="Delivery note">
      <TextField dsyInput [formField]="fields.note" hint="Where should we leave the package?" />
      <Label dsyValidatorHint></Label>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeValidatorsVariations {
  readonly delivery = signal({ note: '' });
  readonly fields = form(this.delivery, (path) =>
    required(path.note, { message: 'Add a note for the driver.' }),
  );
}
