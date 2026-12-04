import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'dock',
  entryPoint: '@ngx-daisy/cdk/dock',
  summary: 'Keep a compact set of primary destinations available at the bottom of the viewport.',
  usage: [
    'Limit the dock to frequently used destinations and keep labels visible alongside the icons. Reserve space above a fixed dock so the final content remains reachable.',
  ],
  angular: [
    'Apply DsyDockItem to anchors for navigation or to native buttons for view changes in place. Bind active to RouterLinkActive or application state, and project the label with DsyDockLabel.',
  ],
  styling: [
    'The dock follows the active daisyUI theme. Set size for the available room, and use a relative position to keep a dock inside an embedded preview.',
  ],
  accessibility: [
    'Keep native navigation semantics and meaningful names. Active items expose current-page state; disabled items leave keyboard navigation and block activation.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'dock-example.ts',
      language: 'typescript',
      content:
        'import { Component } from \'@angular/core\';\nimport { DsyDock, DsyDockItem, DsyDockLabel } from \'@ngx-daisy/cdk/dock\';\n\n@Component({\n  selector: \'app-dock-example\',\n  imports: [DsyDock, DsyDockItem, DsyDockLabel],\n  template: `\n    <dsy-dock label="Main navigation"\n      ><a dsyDockItem href="/projects" active><span dsyDockLabel>Projects</span></a\n      ><a dsyDockItem href="/settings"><span dsyDockLabel>Settings</span></a></dsy-dock\n    >\n  `,\n})\nexport class DockUsageExample {}\n',
    },
  ],
} satisfies ComponentDocumentationContent;
