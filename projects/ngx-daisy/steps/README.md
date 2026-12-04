# @ngx-daisy/cdk/steps

Use `<dsy-steps>` with `<dsy-step>` children for a progress list or an interactive workflow. Import `DsyStepper` and `DsyStepperStep` from `@ngx-daisy/cdk/steps` for both. Change `mode` on the `/steps` playground to see the same workspace setup in either form.

| What you want to build                                           | Use                                        |
| ---------------------------------------------------------------- | ------------------------------------------ |
| Show the status of Name, Contact, and Review                     | [`mode="progress"`](#progress-display)     |
| Let people complete Name, Contact, and Review in separate panels | [`mode="workflow"`](#interactive-workflow) |

## Progress display

In progress mode, each step renders its `label` as a native ordered list item. Bind `current` and `color` to your app's progress state. Use `marker` to supply a decorative `ng-template` for an indicator. The workflow panel content stays out of the progress list.

```html
<dsy-steps mode="progress" aria-label="Workspace setup progress">
  <dsy-step label="Name" color="primary" />
  <dsy-step label="Contact" color="primary" current />
  <dsy-step label="Review" />
</dsy-steps>
<p>Workspace details are saved. Contact details are in progress.</p>
```

## Interactive workflow

`workflow` is the default mode. `DsyStepper` manages the selected panel and the step headers. Use `next()` and `previous()` for navigation. Add `linear` to require valid earlier steps before moving forward.

```ts
import { Component, signal } from '@angular/core';
import { email, form, FormField, required } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyFormField } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyStepper, DsyStepperStep } from '@ngx-daisy/cdk/steps';

@Component({
  selector: 'app-workspace-setup',
  imports: [DsyStepper, DsyStepperStep, DsyButton, DsyFormField, DsyInput, FormField],
  template: `
    <dsy-steps #setup="dsyStepper" mode="workflow" linear aria-label="Workspace setup">
      <dsy-step label="Name" [stepControl]="fields.name">
        <dsy-form-field label="Workspace name">
          <input dsyInput [formField]="fields.name" />
        </dsy-form-field>
        <button dsyButton type="button" (click)="setup.next()">Next</button>
      </dsy-step>
      <dsy-step label="Contact" [stepControl]="fields.contactEmail">
        <dsy-form-field label="Contact email">
          <input dsyInput type="email" [formField]="fields.contactEmail" />
        </dsy-form-field>
        <button dsyButton type="button" (click)="setup.previous()">Back</button>
        <button dsyButton type="button" (click)="setup.next()">Next</button>
      </dsy-step>
      <dsy-step label="Review">
        <p>Workspace: {{ fields.name().value() }}</p>
        <p>Contact: {{ fields.contactEmail().value() }}</p>
        <button dsyButton type="button" (click)="setup.previous()">Back</button>
      </dsy-step>
    </dsy-steps>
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

Set `orientation` to `horizontal` or `vertical` and use `listClass` for the internal list in either mode. In a workflow, set `color` on `<dsy-steps>` and use `headerClass` and `panelClass` to style the headers and panels. [daisyUI Steps appearance](https://daisyui.com/components/steps/)

## Existing templates

The `@ngx-daisy/cdk/stepper` import, `<dsy-stepper>` and `<dsy-stepper-step>` are still supported. The old `/steppers` showcase route opens the interactive example on `/steps`.

The `DsySteps`, `DsyStep`, and `DsyStepIcon` declarations remain available for existing `<ol dsySteps>` or `<ul dsySteps>` lists with `<li dsyStep>` items.
