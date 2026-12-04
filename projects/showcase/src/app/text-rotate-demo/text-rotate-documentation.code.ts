import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'text-rotate',
  entryPoint: '@ngx-daisy/cdk/text-rotate',
  summary: 'Animate a short set of decorative phrases while retaining a stable accessible label.',
  usage: [
    'Use two to six decorative phrases of similar length so the surrounding layout stays steady. Keep instructions and essential information in static text.',
  ],
  angular: [
    'Bind items and duration in milliseconds. Bind running to app state and provide a play and pause control for an ongoing animation.',
  ],
  styling: [
    'Apply typography to the surrounding sentence and leave enough room for the longest item at narrow widths.',
  ],
  accessibility: [
    'Set a stable label that fits in the surrounding sentence. Reduced motion keeps the first phrase visible and preserves the stable label.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'text-rotate-example.ts',
      language: 'typescript',
      content:
        "import { Component } from '@angular/core';\nimport { DsyTextRotate } from '@ngx-daisy/cdk/text-rotate';\n\n@Component({\n  selector: 'app-text-rotate-example',\n  imports: [DsyTextRotate],\n  template: `\n    <dsy-text-rotate\n      [items]=\"['Plan together', 'Build together', 'Ship together']\"\n      [running]=\"false\"\n      label=\"Plan, build and ship together\"\n    />\n  `,\n})\nexport class TextRotateUsageExample {}\n",
    },
  ],
} satisfies ComponentDocumentationContent;
