import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'link',
  entryPoint: '@ngx-daisy/cdk/link',
  summary: 'Apply semantic link colors and interaction styling to a native anchor.',
  usage: [
    'Describe where the link goes using words that make sense on their own. Use a native button for an action within the current view.',
  ],
  angular: [
    'href, RouterLink, target and rel remain native HTML or Angular concerns. Bind active from application routing. Disabled links retain their destination but prevent activation and leave the tab order.',
  ],
  styling: [
    'The default underline helps readers recognize links in running text. Use hover-only underlines when the surrounding layout already makes the links recognizable.',
  ],
  accessibility: [
    'Ensure links remain recognizable without color alone. Give external-link behavior context when it would otherwise surprise the user.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'link-example.ts',
      language: 'typescript',
      content:
        "import { Component } from '@angular/core';\nimport { DsyLink } from '@ngx-daisy/cdk/link';\n\n@Component({\n  selector: 'app-link-example',\n  imports: [DsyLink],\n  template: ` <a dsyLink color=\"primary\" href=\"/projects\">View all projects</a> `,\n})\nexport class LinkUsageExample {}\n",
    },
  ],
} satisfies ComponentDocumentationContent;
