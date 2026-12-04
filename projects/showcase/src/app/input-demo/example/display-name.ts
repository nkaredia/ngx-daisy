import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyInput } from '@ngx-daisy/cdk/input';

@Component({
  selector: 'demo-display-name-input',
  imports: [DsyInput, FormField],
  host: { class: 'block w-full max-w-sm' },
  template: `
    <label class="grid gap-2">
      <span class="font-medium">Display name</span>
      <input dsyInput type="text" autocomplete="nickname" [formField]="profile.displayName" />
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DisplayNameInput {
  protected readonly profile = form(signal({ displayName: 'Alex Morgan' }));
}
