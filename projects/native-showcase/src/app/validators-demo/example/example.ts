import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  signal,
} from '@angular/core';
import { FormField, email, form, required } from '@angular/forms/signals';
import { DsyFormField } from '@ngx-daisy/native/form-field';
import { DsyInput } from '@ngx-daisy/native/input';
import { DsyValidatorHint } from '@ngx-daisy/native/validator';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-validators-preview',
  standalone: true,
  imports: [DsyFormField, DsyInput, DsyValidatorHint, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeValidatorsPreview {
  readonly values = input<PlaygroundValues>([]);
  readonly showHint = computed(() => this.values()[0]?.['showHint'] !== false);
  readonly contact = signal({ email: '' });
  readonly fields = form(this.contact, (path) => {
    required(path.email, { message: 'Enter the email address for your receipt.' });
    email(path.email, { message: 'Enter an address such as maya@example.com.' });
  });
}
