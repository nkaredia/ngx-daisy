import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  signal,
} from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { DsyFormField } from '@ngx-daisy/native/form-field';
import { DsyInput } from '@ngx-daisy/native/input';
import { DsyLabel } from '@ngx-daisy/native/label';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-labels-preview',
  standalone: true,
  imports: [DsyFormField, DsyInput, DsyLabel, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeLabelsPreview {
  readonly values = input<PlaygroundValues>([]);
  readonly decorative = computed(() => this.values()[0]?.['decorative'] !== false);
  readonly contact = signal({ name: 'Maya Chen' });
  readonly fields = form(this.contact, (path) => required(path.name));
}
