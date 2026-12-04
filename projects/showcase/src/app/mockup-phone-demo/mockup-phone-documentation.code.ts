import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'mockup-phone',
  entryPoint: '@ngx-daisy/cdk/mockup-phone',
  summary: 'Place application content inside a decorative phone frame.',
  usage: [
    'Frame a mobile screen with a clear task. Give the projected content room around the camera and allow its layout to adapt when the display narrows.',
  ],
  angular: [
    'DsyMockupPhone generates the camera and display around projected content. Keep app state and event handlers in your Angular component.',
  ],
  styling: [
    'Pass utility classes through displayClass or cameraClass to style those surfaces. Set the frame width in the surrounding layout and use a fluid width for the projected screen.',
  ],
  accessibility: [
    'Name the projected screen for the task it shows. Hide decorative status bars and keep real controls accessible with their own labels.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'mockup-phone-example.ts',
      language: 'typescript',
      content:
        "import { Component } from '@angular/core';\nimport { DsyMockupPhone } from '@ngx-daisy/cdk/mockup-phone';\n\n@Component({\n  selector: 'app-mockup-phone-example',\n  imports: [DsyMockupPhone],\n  template: `\n    <dsy-mockup-phone displayClass=\"bg-base-100\"\n      ><div class=\"p-6\">\n        <h3>Workspace mobile</h3>\n        <p>Your projects on the go.</p>\n      </div></dsy-mockup-phone\n    >\n  `,\n})\nexport class MockupPhoneUsageExample {}\n",
    },
  ],
} satisfies ComponentDocumentationContent;
