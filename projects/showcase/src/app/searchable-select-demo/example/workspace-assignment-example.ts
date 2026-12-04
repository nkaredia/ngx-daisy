import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyError, DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsySearchableSelect } from '@ngx-daisy/cdk/searchable-select';

@Component({
  selector: 'demo-workspace-assignment-example',
  standalone: true,
  imports: [DsySearchableSelect, DsyFormField, DsyHint, DsyError, DsyButton, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="grid min-w-0 gap-4">
      <dsy-form-field label="Assignment workspace">
        <dsy-searchable-select
          id="assignment-workspace"
          [formField]="fields.workspaceId"
          [options]="workspaces"
          placeholder="Search workspaces"
        />
        <dsy-hint>Choose a workspace to route this request.</dsy-hint>
        @if (fields.workspaceId().getError('required')?.message; as message) {
          <dsy-error>{{ message }}</dsy-error>
        }
      </dsy-form-field>
      <p class="text-sm">
        Form value
        <code id="assignment-workspace-value">{{ fields.workspaceId().value() ?? 'null' }}</code>
      </p>
      <button
        dsyButton
        variant="outline"
        type="button"
        class="justify-self-start"
        (click)="fields().reset({ workspaceId: null })"
      >
        Reset assignment
      </button>
    </div>
  `,
})
export class WorkspaceAssignmentExample {
  protected readonly workspaces = [
    { value: 'ws-client-services', label: 'Client Services' },
    { value: 'ws-operations', label: 'Operations' },
    { value: 'ws-studio-support', label: 'Studio Support' },
  ];
  private readonly assignment = signal<{ workspaceId: string | null }>({
    workspaceId: 'ws-client-services',
  });
  protected readonly fields = form(this.assignment, (path) => {
    required(path.workspaceId, { message: 'Choose a workspace.' });
  });
}
