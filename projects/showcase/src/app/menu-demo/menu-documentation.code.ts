import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'menu',
  entryPoint: '@ngx-daisy/cdk/menu',
  summary: 'Arrange site navigation and related links with native lists and optional disclosures.',
  usage: [
    'Give related destinations a short group title. Start with a flat list and use a disclosure when one group needs several links.',
  ],
  angular: [
    'Use DsyMenuItem on links and bind active to the current route. DsyMenuSubmenu exposes an opened model on native details when the app needs to read or set its state.',
    'Use Dropdown for action commands that need application menu keyboard behavior.',
  ],
  styling: [
    'Use orientation to choose a row or column. Project your own text, decorative icons, and layout utilities inside the links.',
  ],
  accessibility: [
    'Put navigation links in a named nav element. Active items expose aria-current and native details retain their keyboard behavior.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'menu-example.ts',
      language: 'typescript',
      content:
        "import { Component } from '@angular/core';\nimport {\n  DsyMenu,\n  DsyMenuTitle,\n  DsyMenuItem,\n  DsyMenuSubmenu,\n} from '@ngx-daisy/cdk/menu';\n\n@Component({\n  selector: 'app-menu-example',\n  imports: [DsyMenu, DsyMenuTitle, DsyMenuItem, DsyMenuSubmenu],\n  template: `\n    <ul dsyMenu>\n      <li dsyMenuTitle>Workspace</li>\n      <li><a dsyMenuItem href=\"/overview\" active>Overview</a></li>\n      <li>\n        <details dsyMenuSubmenu>\n          <summary>Projects</summary>\n          <ul>\n            <li><a dsyMenuItem href=\"/projects/recent\">Recent projects</a></li>\n          </ul>\n        </details>\n      </li>\n    </ul>\n  `,\n})\nexport class MenuUsageExample {}\n",
    },
  ],
} satisfies ComponentDocumentationContent;
