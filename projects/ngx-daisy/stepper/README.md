# Stepper

Use Stepper to **run a workflow one panel at a time**. For example, people can enter workspace details, add a contact email, and review both before creating the workspace.

- `DsyStepper` manages the selected panel and the step headers. Use `next()` and `previous()` for navigation. Add `linear` to require valid earlier steps before moving forward.
- `DsyStepperStep` defines the label and content of one panel. It can use a form field or control to determine whether the step is complete.

Import both from `@ngx-daisy/cdk/stepper`. The headers share the daisyUI Steps appearance. Use [`DsySteps` and `DsyStep`](../steps/README.md) when you need a display of progress your app already tracks. [Angular CDK Stepper](https://github.com/angular/components/blob/main/src/cdk/stepper/stepper.md)

```ts
import { Component, signal } from '@angular/core';
import { email, form, FormField, required } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyFormField } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyStepper, DsyStepperStep } from '@ngx-daisy/cdk/stepper';

@Component({
  selector: 'app-workspace-setup',
  imports: [DsyStepper, DsyStepperStep, DsyButton, DsyFormField, DsyInput, FormField],
  template: `
    <dsy-stepper #setup="dsyStepper" linear aria-label="Workspace setup">
      <dsy-stepper-step label="Name" [stepControl]="fields.name">
        <dsy-form-field label="Workspace name">
          <input dsyInput [formField]="fields.name" />
        </dsy-form-field>
        <button dsyButton type="button" (click)="setup.next()">Next</button>
      </dsy-stepper-step>
      <dsy-stepper-step label="Contact" [stepControl]="fields.contactEmail">
        <dsy-form-field label="Contact email">
          <input dsyInput type="email" [formField]="fields.contactEmail" />
        </dsy-form-field>
        <button dsyButton type="button" (click)="setup.previous()">Back</button>
        <button dsyButton type="button" (click)="setup.next()">Next</button>
      </dsy-stepper-step>
      <dsy-stepper-step label="Review">
        <p>Workspace: {{ fields.name().value() }}</p>
        <p>Contact: {{ fields.contactEmail().value() }}</p>
        <button dsyButton type="button" (click)="setup.previous()">Back</button>
      </dsy-stepper-step>
    </dsy-stepper>
  `,
})
export class WorkspaceSetup {
  readonly fields = form(signal({ name: '', contactEmail: '' }), (path) => {
    required(path.name);
    required(path.contactEmail);
    email(path.contactEmail);
  });
}
```

`stepControl` accepts an Angular Signal Forms field or a Reactive Forms control. In linear mode, an earlier required step with invalid or pending validation prevents advancement. A step without a `stepControl` can use `completed` to express app-owned requirements. Set `optional` to allow proceeding past a step or `editable="false"` to prevent returning to it. The `interacted` output lets the app reveal its usual form errors when a user tries to leave a step.

Switch steps programmatically with `selectedIndex`, or use `[(selectedIndex)]` to track the current step. `selectionChange` delivers the previous and new steps and indices. `reset()` delegates to the CDK's step and form reset behavior. Panels retain their mounted content while users move between steps.

The header is a labelled tablist. Arrow keys move focus between step headers, and Enter or Space selects the focused step. Provide an `aria-label` or `aria-labelledby` for the stepper and a label for each step.

Set `orientation` to `horizontal` or `vertical`. Use `color`, `headerClass`, and `panelClass` to style the daisyUI step indicators and content. The `/steppers` showcase runs the three-panel workspace setup. The `/steps` showcase displays the same process as a status list. [daisyUI Steps appearance](https://daisyui.com/components/steps/)
