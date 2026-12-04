import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'hover-3d',
  entryPoint: '@ngx-daisy/cdk/hover-3d',
  summary: 'Give a surface a subtle pointer-driven tilt effect.',
  usage: [
    'Use tilt sparingly on a featured card or illustration. Keep key details visible on the resting card.',
  ],
  angular: [
    'Project your card content and bind disabled to turn off the effect. Use ordinary links for navigation and buttons for actions inside the card.',
  ],
  styling: [
    'Style the projected card with theme surfaces and allow space around it for tilt. Keep focus indicators visible on projected controls.',
  ],
  accessibility: [
    'Keep essential information in visible text. Reduced-motion preferences suppress the tilt, and projected controls remain available through their usual interactions.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'hover-3d-example.ts',
      language: 'typescript',
      content:
        "import { Component } from '@angular/core';\nimport { DsyHover3d } from '@ngx-daisy/cdk/hover-3d';\n\n@Component({\n  selector: 'app-hover-3d-example',\n  imports: [DsyHover3d],\n  template: `\n    <div dsyHover3d class=\"rounded-box bg-base-200 p-6\">\n      <h3>Featured workspace</h3>\n      <a href=\"/workspaces\">Open workspace</a>\n    </div>\n  `,\n})\nexport class Hover3dUsageExample {}\n",
    },
  ],
} satisfies ComponentDocumentationContent;
