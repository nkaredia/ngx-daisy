import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { DsyInput } from '@ngx-daisy/native/input';
import { DsyLabel } from '@ngx-daisy/native/label';

@Component({
  selector: 'app-labels-variations',
  standalone: true,
  imports: [DsyInput, DsyLabel, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout>
      <Label dsyLabel decorative [dsyLabelFor]="nickname" text="Nickname"></Label>
      <TextField #nickname dsyInput label="Nickname" [formField]="fields.nickname" />
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeLabelsVariations {
  readonly profile = signal({ nickname: 'Maya' });
  readonly fields = form(this.profile);
}
