# Stepper

Import `DsyStepper` and `DsyStepperStep` from `@ngx-daisy/cdk/stepper`. Give each step a label and project its form fields or other content. Use the stepper's `next()` and `previous()` methods for navigation. Add `linear` to gate forward navigation with validation. [Angular CDK Stepper](https://github.com/angular/components/blob/main/src/cdk/stepper/stepper.md)

```ts
import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyFormField } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyStepper, DsyStepperStep } from '@ngx-daisy/cdk/stepper';

@Component({
  selector: 'app-workspace-setup',
  imports: [DsyStepper, DsyStepperStep, DsyButton, DsyFormField, DsyInput, FormField],
  template: `
    <dsy-stepper #setup="dsyStepper" linear aria-label="Workspace setup">
      <dsy-stepper-step label="Workspace" [stepControl]="fields.name">
        <dsy-form-field label="Workspace name">
          <input dsyInput [formField]="fields.name" />
        </dsy-form-field>
        <button dsyButton type="button" (click)="setup.next()">Next</button>
      </dsy-stepper-step>
      <dsy-stepper-step label="Review">
        <p>Workspace: {{ fields.name().value() }}</p>
        <button dsyButton type="button" (click)="setup.previous()">Back</button>
      </dsy-stepper-step>
    </dsy-stepper>
  `,
})
export class WorkspaceSetup {
  readonly fields = form(signal({ name: '' }), (path) => required(path.name));
}
```

`stepControl` accepts an Angular Signal Forms field or a Reactive Forms control. In linear mode, an earlier required step with invalid or pending validation prevents advancement. A step without a `stepControl` can use `completed` to express app-owned requirements. Set `optional` to allow proceeding past a step or `editable="false"` to prevent returning to it. The `interacted` output lets the app reveal its usual form errors when a user tries to leave a step.

Switch steps programmatically with `selectedIndex`, or use `[(selectedIndex)]` to track the current step. `selectionChange` delivers the previous and new steps and indices. `reset()` delegates to the CDK's step and form reset behavior. Panels retain their mounted content while users move between steps.

The header is a labelled tablist. Arrow keys move focus between step headers, and Enter or Space selects the focused step. Provide an `aria-label` or `aria-labelledby` for the stepper and a label for each step.

Set `orientation` to `horizontal` or `vertical`. Use `color`, `headerClass`, and `panelClass` to style the daisyUI step indicators and content. The showcase at `/steppers` demonstrates a three-step form. [daisyUI Steps](https://daisyui.com/components/steps/)
