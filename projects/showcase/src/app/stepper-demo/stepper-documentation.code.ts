import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'stepper',
  entryPoint: '@ngx-daisy/cdk/stepper',
  summary: 'Run a workflow with one active panel and optional validation before advancing.',
  usage: [
    'Use Stepper for the workspace setup itself. People enter workspace and contact details in separate panels, then review them.',
    'Use Steps for a progress display. It shows status from your app as a list of milestones.',
    'Place Back and Next buttons inside the panels that need them. Keep the final action under application control, such as creating a workspace after the review step.',
  ],
  angular: [
    'DsyStepper manages the selected panel and renders the step headers. Each DsyStepperStep provides the label and content for one panel. Import both from @ngx-daisy/cdk/stepper.',
    'Enable linear mode and bind stepControl to the Signal Forms field or Angular Reactive Forms control that governs each step.',
    'Define validators in your form. Use the interacted event to mark fields as touched after someone tries to leave a step and show any relevant errors.',
  ],
  styling: [
    'The step indicators use daisyUI Steps and inherit the current theme. Set color for the progress indicators and orientation to arrange the headers horizontally or vertically.',
    'Use headerClass and panelClass for app-owned styling. The step content can use any appropriate layout and form controls.',
  ],
  accessibility: [
    'Name the stepper and use clear step labels. In the headers, arrow keys move focus and Enter or Space selects a step when validation allows it.',
    'Inactive panels are hidden. Keep error messages close to their fields and make the final action specific to what it does.',
  ],
  apiNotes: [
    { name: 'linear', description: 'Check previous steps before allowing forward navigation.' },
    {
      name: 'selectedIndex',
      description: 'The zero-based selected step index. Supports two-way binding.',
    },
    {
      name: 'selectionChange',
      description: 'Emits the selected and previous steps and their indices.',
    },
    {
      name: 'next() / previous()',
      description: 'Move through the workflow using the configured validation and editability.',
    },
    {
      name: 'stepControl',
      description:
        'The Signal Forms field or Reactive Forms control used for the step’s validation.',
    },
    { name: 'interacted', description: 'Emits when the user first attempts to leave a step.' },
  ],
  files: [
    {
      path: 'delivery-stepper.ts',
      language: 'typescript',
      content: `import { Component, signal } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyStepper, DsyStepperStep } from '@ngx-daisy/cdk/stepper';

@Component({
  selector: 'app-delivery-stepper',
  imports: [DsyStepper, DsyStepperStep, DsyButton],
  template: \`
    <dsy-stepper
      #stepper="dsyStepper"
      aria-label="Delivery setup"
      [(selectedIndex)]="activeStep"
      orientation="vertical"
    >
      <dsy-stepper-step label="Delivery method">
        <p>Deliver to the main office.</p>
        <button dsyButton type="button" (click)="stepper.next()">Next</button>
      </dsy-stepper-step>
      <dsy-stepper-step label="Review">
        <p>Review the delivery before placing the order.</p>
        <button dsyButton type="button" (click)="stepper.previous()">Back</button>
      </dsy-stepper-step>
    </dsy-stepper>
  \`,
})
export class DeliveryStepper {
  readonly activeStep = signal(0);
}
`,
    },
  ],
} satisfies ComponentDocumentationContent;
