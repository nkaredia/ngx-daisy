import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'steps',
  entryPoint: '@ngx-daisy/cdk/steps',
  summary: 'Show progress or run an interactive workflow with the same step indicators.',
  usage: [
    'Use a progress list on a dashboard to show which workspace setup details are already saved. The list displays status supplied by your app.',
    'Use interactive steps for the setup itself. Put Back and Next inside the panels that need them, and handle the final action in your app.',
  ],
  angular: [
    'DsySteps styles an ordered or unordered list. DsyStep styles one list item, and DsyStepIcon can add a custom marker.',
    'For an interactive workflow, DsyStepper renders <dsy-steps> and manages the selected panel. Each DsyStepperStep supplies one <dsy-step> panel.',
    'Enable linear mode and bind stepControl to a Signal Forms field or Reactive Forms control to require valid input before advancing. Use the interacted event to mark a field as touched when someone tries to leave the step.',
  ],
  styling: [
    'Both compositions use the same daisyUI indicators and inherit the active theme. Set orientation to arrange the steps horizontally or vertically.',
    'Set color on individual list items or for the interactive workflow. Use headerClass and panelClass to style the interactive header and panel slots.',
  ],
  accessibility: [
    'In a progress list, current exposes aria-current="step". Provide textual status alongside connector colors.',
    'Name the interactive workflow and each step. In the headers, arrow keys move focus and Enter or Space selects a step when validation allows it. Inactive panels stay hidden and inert.',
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
      description: 'A Signal Forms field or Reactive Forms control used for step validation.',
    },
    { name: 'interacted', description: 'Emits when the user first tries to leave a step.' },
  ],
  files: [
    {
      path: 'workspace-progress.ts',
      language: 'typescript',
      content:
        'import { Component } from \'@angular/core\';\nimport { DsySteps, DsyStep } from \'@ngx-daisy/cdk/steps\';\n\n@Component({\n  selector: \'app-workspace-progress\',\n  imports: [DsySteps, DsyStep],\n  template: `\n    <ol dsySteps aria-label="Workspace setup progress">\n      <li dsyStep color="primary">Name</li>\n      <li dsyStep color="primary" current>Contact</li>\n      <li dsyStep>Review</li>\n    </ol>\n    <p>Workspace details are saved. Contact details are in progress.</p>\n  `,\n})\nexport class WorkspaceProgress {}\n',
    },
    {
      path: 'delivery-setup.ts',
      language: 'typescript',
      content: `import { Component } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyStepper, DsyStepperStep } from '@ngx-daisy/cdk/steps';

@Component({
  selector: 'app-delivery-setup',
  imports: [DsyStepper, DsyStepperStep, DsyButton],
  template: \`
    <dsy-steps #setup="dsyStepper" aria-label="Delivery setup">
      <dsy-step label="Delivery method">
        <p>Deliver to the main office.</p>
        <button dsyButton type="button" (click)="setup.next()">Next</button>
      </dsy-step>
      <dsy-step label="Review">
        <p>Review the delivery before placing the order.</p>
        <button dsyButton type="button" (click)="setup.previous()">Back</button>
      </dsy-step>
    </dsy-steps>
  \`,
})
export class DeliverySetup {}
`,
    },
  ],
} satisfies ComponentDocumentationContent;
