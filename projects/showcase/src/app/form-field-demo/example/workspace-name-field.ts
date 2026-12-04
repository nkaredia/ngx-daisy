import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { DsyError, DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';

@Component({
  selector: 'demo-workspace-name-field',
  imports: [DsyError, DsyFormField, DsyHint, DsyInput, FormField],
  host: { class: 'block w-full max-w-sm' },
  template: `
    <dsy-form-field label="Workspace name">
      <input dsyInput type="text" autocomplete="organization" [formField]="workspace.name" />
      <dsy-hint>Teammates will see this name in their workspace list.</dsy-hint>
      @if (workspace.name().getError('required')?.message; as message) {
        <dsy-error>{{ message }}</dsy-error>
      }
    </dsy-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class WorkspaceNameField {
  protected readonly workspace = form(signal({ name: '' }), (path) => {
    required(path.name, { message: 'Enter a workspace name.' });
  });
}
