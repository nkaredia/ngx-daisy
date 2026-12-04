import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'steps',
  entryPoint: '@ngx-daisy/cdk/steps',
  summary: 'Display progress through a sequence whose state comes from your app.',
  usage: [
    'Use Steps for a progress display, such as showing which workspace setup details are already saved. The list displays status supplied by your app.',
    'Use Stepper for the setup itself, where people move between panels and may need to fill in required fields before continuing.',
  ],
  angular: [
    'DsySteps styles an ordered or unordered list. DsyStep styles one list item, and DsyStepIcon can add a custom marker.',
    'Set current and color from application state. The current flag labels one list item as the current milestone.',
  ],
  styling: [
    'Appearance follows the active daisyUI theme. Use application utilities for spacing, layout and responsive sizing; keep disabled, hidden and inert safeguards. Match the library prefix provider to the CSS prefix configuration.',
    'Projected content accepts application classes and native semantics. Use the component inputs for supported variants and theme tokens for consistent colors, radii and density.',
  ],
  accessibility: [
    'The current step exposes aria-current="step". Provide textual status so progress is understandable without relying on connector colors.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'workspace-progress.ts',
      language: 'typescript',
      content:
        'import { Component } from \'@angular/core\';\nimport { DsySteps, DsyStep } from \'@ngx-daisy/cdk/steps\';\n\n@Component({\n  selector: \'app-workspace-progress\',\n  imports: [DsySteps, DsyStep],\n  template: `\n    <ol dsySteps aria-label="Workspace setup progress">\n      <li dsyStep color="primary">Name</li>\n      <li dsyStep color="primary" current>Contact</li>\n      <li dsyStep>Review</li>\n    </ol>\n    <p>Workspace details are saved. Contact details are in progress.</p>\n  `,\n})\nexport class WorkspaceProgress {}\n',
    },
  ],
} satisfies ComponentDocumentationContent;
