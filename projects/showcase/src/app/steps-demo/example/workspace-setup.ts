import {
  ChangeDetectionStrategy,
  computed,
  Component,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { email, form, FormField, required } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyError, DsyFormField } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyStepper, DsyStepperStep } from '@ngx-daisy/cdk/steps';

type WorkspaceSetupValues = Partial<{
  [
    Key in
      'mode' | 'color' | 'listClass' | 'headerClass' | 'panelClass' | 'ariaLabel' | 'ariaLabelledBy'
  ]: ReturnType<DsyStepper[Key]>;
}>;

@Component({
  selector: 'demo-workspace-setup',
  imports: [DsyStepper, DsyStepperStep, DsyFormField, DsyInput, DsyError, DsyButton, FormField],
  templateUrl: './workspace-setup.html',
  styleUrl: './workspace-setup.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class WorkspaceSetup {
  readonly values = input<readonly WorkspaceSetupValues[]>([]);
  protected readonly props = computed(() => this.values()[0] ?? {});

  protected readonly model = signal({ workspaceName: '', contactEmail: '' });
  protected readonly fields = form(this.model, (path) => {
    required(path.workspaceName, { message: 'Enter a workspace name.' });
    required(path.contactEmail, { message: 'Enter a contact email.' });
    email(path.contactEmail, { message: 'Enter a valid email address.' });
  });
  protected readonly created = signal(false);
  protected readonly progressIndex = computed(() => {
    if (this.created()) return 3;
    if (this.fields.workspaceName().invalid()) return 0;
    return this.fields.contactEmail().invalid() ? 1 : 2;
  });

  protected createWorkspace(): void {
    if (this.fields().valid()) this.created.set(true);
  }
}
