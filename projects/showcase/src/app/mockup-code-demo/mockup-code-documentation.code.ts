import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'mockup-code',
  entryPoint: '@ngx-daisy/cdk/mockup-code',
  summary: 'Present terminal-style output with optional line prefixes.',
  usage: [
    'Put each command or output line in native pre and code elements. Use a shell prompt before a command and use explicit result text for output.',
  ],
  angular: [
    'DsyCodeLine applies the prefix to its pre element. Bind it when the prompt varies and keep the actual command in the nested code element. Applications supply their own syntax highlighting.',
  ],
  styling: [
    'Let long lines scroll within the terminal frame. Constrain the surrounding layout so command width cannot expand the page.',
  ],
  accessibility: [
    'Render command and result text as text nodes. Give a scrollable frame a descriptive name and make it focusable so keyboard users can scroll it.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'mockup-code-example.ts',
      language: 'typescript',
      content:
        "import { Component } from '@angular/core';\nimport { DsyMockupCode, DsyCodeLine } from '@ngx-daisy/cdk/mockup-code';\n\n@Component({\n  selector: 'app-mockup-code-example',\n  imports: [DsyMockupCode, DsyCodeLine],\n  template: `\n    <div dsyMockupCode>\n      <pre dsyCodeLine=\"$\"><code>yarn add @ngx-daisy/cdk</code></pre>\n      <pre dsyCodeLine=\">\"><code>Ready to build.</code></pre>\n    </div>\n  `,\n})\nexport class MockupCodeUsageExample {}\n",
    },
  ],
} satisfies ComponentDocumentationContent;
