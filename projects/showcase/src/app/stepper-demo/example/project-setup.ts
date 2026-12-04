import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyError, DsyFormField } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyStepper, DsyStepperStep } from '@ngx-daisy/cdk/stepper';

@Component({
  selector: 'demo-project-setup',
  imports: [DsyStepper, DsyStepperStep, DsyFormField, DsyInput, DsyError, DsyButton, FormField],
  host: { class: 'block w-full min-w-0 max-w-sm' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <dsy-stepper #stepper="dsyStepper" aria-label="Project setup" linear>
      <dsy-stepper-step
        label="Name"
        [stepControl]="fields.name"
        (interacted)="fields.name().markAsTouched()"
      >
        <dsy-form-field label="Project name">
          <input dsyInput type="text" [formField]="fields.name" />
          @if (fields.name().getError('required')?.message; as message) {
            <dsy-error>{{ message }}</dsy-error>
          }
        </dsy-form-field>
        <button dsyButton type="button" class="mt-3" (click)="stepper.next()">Next</button>
      </dsy-stepper-step>
      <dsy-stepper-step label="Review">
        <p class="wrap-anywhere">Project name: {{ fields.name().value() }}</p>
        <button dsyButton type="button" class="mt-3" (click)="stepper.previous()">Back</button>
      </dsy-stepper-step>
    </dsy-stepper>
  `,
})
export class ProjectSetup {
  private readonly project = signal({ name: '' });
  protected readonly fields = form(this.project, (path) => {
    required(path.name, { message: 'Enter a project name.' });
  });
}
