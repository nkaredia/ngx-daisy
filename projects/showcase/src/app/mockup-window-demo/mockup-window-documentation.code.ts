import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'mockup-window',
  entryPoint: '@ngx-daisy/cdk/mockup-window',
  summary: 'Frame application content in a decorative desktop window.',
  usage: [
    'Place a settings screen, screenshot or application form in the frame. Give live content its own headings and group related fields together.',
  ],
  angular: [
    'Project the panel into DsyMockupWindow. Inputs and forms continue using the bindings and validation of their owning Angular component.',
  ],
  styling: [
    'Use theme tokens to distinguish the window frame and panel surfaces. Let the panel’s columns stack at narrow widths so its fields stay visible.',
  ],
  accessibility: [
    'Keep the frame’s chrome decorative and preserve labels, headings and focus on projected content. Use a dialog for a panel that needs modal behavior.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'mockup-window-example.ts',
      language: 'typescript',
      content:
        "import { Component } from '@angular/core';\nimport { DsyMockupWindow } from '@ngx-daisy/cdk/mockup-window';\n\n@Component({\n  selector: 'app-mockup-window-example',\n  imports: [DsyMockupWindow],\n  template: `\n    <div dsyMockupWindow class=\"border border-base-300\">\n      <div class=\"bg-base-200 p-8\">Desktop application preview</div>\n    </div>\n  `,\n})\nexport class MockupWindowUsageExample {}\n",
    },
  ],
} satisfies ComponentDocumentationContent;
