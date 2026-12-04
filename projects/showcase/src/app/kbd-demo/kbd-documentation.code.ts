import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'kbd',
  entryPoint: '@ngx-daisy/cdk/kbd',
  summary: 'Show the keys used to perform an action.',
  usage: [
    'Use a separate kbd element for each key. Include the action name and distinguish platform-specific shortcuts when the keys differ.',
  ],
  angular: [
    'Apply dsyKbd to native kbd elements. Implement any shortcut handler in the component or service that owns the action.',
  ],
  styling: [
    'Choose a keycap size that matches the surrounding text. Keep keycaps in a combination at the same size and allow longer labels to wrap with the instruction.',
  ],
  accessibility: [
    'Use recognizable key names and make combined keys understandable in reading order. Preserve browser and assistive-technology shortcuts when adding app shortcuts.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'kbd-example.ts',
      language: 'typescript',
      content:
        "import { Component } from '@angular/core';\nimport { DsyKbd } from '@ngx-daisy/cdk/kbd';\n\n@Component({\n  selector: 'app-kbd-example',\n  imports: [DsyKbd],\n  template: ` <p>Save changes: <kbd dsyKbd>Ctrl</kbd> + <kbd dsyKbd>S</kbd></p> `,\n})\nexport class KbdUsageExample {}\n",
    },
  ],
} satisfies ComponentDocumentationContent;
