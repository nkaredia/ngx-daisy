import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'tabs',
  entryPoint: '@ngx-daisy/cdk/tabs',
  summary: 'Switch between related panels while retaining each panel’s Angular state.',
  usage: [
    'Use short tab labels for panels within the same view, such as pickup and returns. Use links when each destination has its own URL.',
    'Match panels by index for a fixed order or by a unique value when tabs can be reordered.',
  ],
  angular: [
    'Bind selectedIndex to control positional selection, or bind selectedValue and share each value between a tab and its panel. Inactive panels stay instantiated, hidden and inert, so they can retain local state.',
  ],
  styling: [
    'Use variant, placement and size for the strip. Use listClass for the strip’s layout and ordinary classes for the panel content. Keep the strip and panel aligned when using lifted tabs.',
  ],
  accessibility: [
    'Give each tablist a label that identifies its panels. Automatic activation selects on focus. In manual mode, arrow keys move focus and Enter or Space selects the focused tab.',
    'Tabs and panels share linked IDs. When selection moves away from a focused panel, focus returns to the new tab.',
  ],
  apiNotes: [
    {
      name: 'DsyTabs selection',
      description:
        'Bind selectedIndex for positional selection or selectedValue for named selection. An unavailable value displays the first enabled tab. User activation updates both models.',
    },
    {
      name: 'DsyTab / DsyTabPanel value',
      description:
        'Each named panel matches the tab with the same value, including when tabs or panels are reordered. A panel without a value uses its numeric dsyTabPanel index.',
    },
  ],
  files: [
    {
      path: 'tabs-example.ts',
      language: 'typescript',
      content:
        'import { Component } from \'@angular/core\';\nimport { DsyTabs, DsyTab, DsyTabPanel } from \'@ngx-daisy/cdk/tabs\';\n\n@Component({\n  selector: \'app-tabs-example\',\n  imports: [DsyTabs, DsyTab, DsyTabPanel],\n  template: `\n    <dsy-tabs label="Project details" variant="border"\n      ><button dsyTab>Overview</button><button dsyTab>Activity</button>\n      <section dsyTabPanel="0">Project overview</section>\n      <section dsyTabPanel="1">Recent activity</section></dsy-tabs\n    >\n  `,\n})\nexport class TabsUsageExample {}\n',
    },
  ],
} satisfies ComponentDocumentationContent;
