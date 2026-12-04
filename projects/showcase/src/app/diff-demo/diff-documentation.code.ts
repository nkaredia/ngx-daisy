import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'diff',
  entryPoint: '@ngx-daisy/cdk/diff',
  summary: 'Compare two noninteractive visual layers with a draggable reveal divider.',
  usage: [
    'Compare versions of the same subject with matching dimensions. Align the layers so readers can focus on the change.',
  ],
  angular: [
    'Project the layers with dsyDiffBefore and dsyDiffAfter. Bind position to read or update the 0–100 percentage revealed from the first layer.',
  ],
  styling: [
    'Use a shared aspect ratio or equal dimensions on the layers. Apply stageClass to the comparison surface and sliderClass to the native range control.',
  ],
  accessibility: [
    'Name the comparison and each layer. Use valueText to describe the revealed amount when a plain percentage needs context. Keep both layers free of interactive descendants.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'diff-example.ts',
      language: 'typescript',
      content:
        'import { Component } from \'@angular/core\';\nimport { DsyDiff } from \'@ngx-daisy/cdk/diff\';\n\n@Component({\n  selector: \'app-diff-example\',\n  imports: [DsyDiff],\n  template: `\n    <dsy-diff label="Compare original and edited photo"\n      ><img dsyDiffBefore src="/assets/original.jpg" alt="Original photograph" /><img\n        dsyDiffAfter\n        src="/assets/edited.jpg"\n        alt="Edited photograph"\n    /></dsy-diff>\n  `,\n})\nexport class DiffUsageExample {}\n',
    },
  ],
} satisfies ComponentDocumentationContent;
