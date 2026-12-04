import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'accordion',
  entryPoint: '@ngx-daisy/cdk/accordion',
  summary: 'Group related disclosures and choose how many can stay open.',
  usage: [
    'Use one panel per topic. The default shows at most one panel at a time, which suits a list of independent questions.',
    'Use multi when people need to compare details or follow several requirements together. Use Collapse on its own for a single disclosure.',
  ],
  angular: [
    'Import DsyAccordion from @ngx-daisy/cdk/accordion and DsyCollapse from @ngx-daisy/cdk/collapse. Each panel has an opened model. The group coordinates which panels can be open.',
  ],
  styling: [
    'Appearance follows the active daisyUI theme. Use application utilities for spacing, layout and responsive sizing; keep disabled, hidden and inert safeguards. Match the library prefix provider to the CSS prefix configuration.',
    'Projected content accepts application classes and native semantics. Use the component inputs for supported variants and theme tokens for consistent colors, radii and density.',
  ],
  accessibility: [
    'Each heading is a native button with expanded state and a linked region. Closing a focused panel returns focus to its heading.',
  ],
  apiNotes: [
    {
      name: 'multi',
      description: 'Allows more than one panel to stay open. Defaults to false.',
    },
    {
      name: 'openAll()',
      description: 'Opens enabled panels when multi is enabled.',
    },
    {
      name: 'closeAll()',
      description: 'Closes enabled panels in either mode.',
    },
  ],
  files: [
    {
      path: 'workspace-help.ts',
      language: 'typescript',
      content: `import { Component, signal } from '@angular/core';
import { DsyAccordion } from '@ngx-daisy/cdk/accordion';
import { DsyCollapse } from '@ngx-daisy/cdk/collapse';

@Component({
  selector: 'app-workspace-help',
  imports: [DsyAccordion, DsyCollapse],
  template: \`
    <dsy-accordion>
      <dsy-collapse title="Billing" [(opened)]="billingOpen">
        <p>Find previous invoices in Workspace settings.</p>
      </dsy-collapse>
      <dsy-collapse title="Team access">
        <p>Invite teammates from the Members page.</p>
      </dsy-collapse>
    </dsy-accordion>
  \`,
})
export class WorkspaceHelp {
  readonly billingOpen = signal(true);
}
`,
    },
  ],
} satisfies ComponentDocumentationContent;
