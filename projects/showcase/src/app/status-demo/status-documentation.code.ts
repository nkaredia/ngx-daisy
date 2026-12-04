import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'status',
  entryPoint: '@ngx-daisy/cdk/status',
  summary: 'Show a compact visual status marker beside a readable label.',
  usage: [
    'Use a status dot to help readers scan a list of service or presence states. Keep the state visible in text, such as Operational or Maintenance.',
  ],
  angular: [
    'Bind the dot color and visible label from the same app state. For meaningful updates, place the changing text in an app-owned live region.',
  ],
  styling: [
    'Use the same semantic color for a state wherever it appears. Set size to fit the accompanying label and keep spacing on the surrounding layout.',
  ],
  accessibility: [
    'Use aria-hidden on a decorative dot next to equivalent visible text. Keep the state legible with the theme’s usual text treatment.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'status-example.ts',
      language: 'typescript',
      content:
        "import { Component } from '@angular/core';\nimport { DsyStatus } from '@ngx-daisy/cdk/status';\n\n@Component({\n  selector: 'app-status-example',\n  imports: [DsyStatus],\n  template: `\n    <p><span dsyStatus color=\"success\" aria-hidden=\"true\"></span> Available</p>\n  `,\n})\nexport class StatusUsageExample {}\n",
    },
  ],
} satisfies ComponentDocumentationContent;
