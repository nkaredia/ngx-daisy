import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'navbar',
  entryPoint: '@ngx-daisy/cdk/navbar',
  summary: 'Compose a navigation bar with start, center and end regions.',
  usage: [
    'Put the brand or home link first. Place common destinations and actions where they fit, and use the center slot only when you need it.',
  ],
  angular: [
    'Project RouterLink, native anchors or buttons into DsyNavbarStart, DsyNavbarCenter, and DsyNavbarEnd. Compose a drawer or dropdown if you need a separate mobile navigation control.',
  ],
  styling: [
    'Use theme utilities for the bar’s surface and responsive layout utilities to manage the available space. The projected regions retain their daisyUI styling.',
  ],
  accessibility: [
    'Name the navigation region, use links for destinations, and use buttons for actions. Keep controls hidden at a breakpoint out of the tab order.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'navbar-example.ts',
      language: 'typescript',
      content:
        'import { Component } from \'@angular/core\';\nimport {\n  DsyNavbar,\n  DsyNavbarStart,\n  DsyNavbarCenter,\n  DsyNavbarEnd,\n} from \'@ngx-daisy/cdk/navbar\';\n\n@Component({\n  selector: \'app-navbar-example\',\n  imports: [DsyNavbar, DsyNavbarStart, DsyNavbarCenter, DsyNavbarEnd],\n  template: `\n    <dsy-navbar label="Main navigation"\n      ><div dsyNavbarStart><a href="/">Workspace</a></div>\n      <div dsyNavbarCenter><a href="/projects">Projects</a></div>\n      <div dsyNavbarEnd><a href="/settings">Settings</a></div></dsy-navbar\n    >\n  `,\n})\nexport class NavbarUsageExample {}\n',
    },
  ],
} satisfies ComponentDocumentationContent;
