import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'tabs',
  entryPoint: '@ngx-daisy/cdk/tabs',
  summary: 'Switch between related panels while retaining each panel’s Angular state.',
  usage: [
    'Use short tab labels for closely related content. Match each panel to a projected tab by its position or a unique value.',
  ],
  angular: [
    'Use DsyTabs, DsyTab and DsyTabPanel for both selection styles. Bind selectedIndex for positional selection, or use selectedValue and give the tab and panel matching unique values. Automatic activation selects on focus. Manual activation waits for Enter or Space. Inactive panels remain instantiated, hidden and inert.',
  ],
  styling: [
    'Appearance follows the active daisyUI theme. Use application utilities for spacing, layout and responsive sizing; keep disabled, hidden and inert safeguards. Match the library prefix provider to the CSS prefix configuration.',
    'Use variant, placement, size and listClass for the tab strip. Panels accept ordinary classes. Keep hidden/inert panel semantics and the lifted-tab bridge intact.',
  ],
  accessibility: [
    'CDK manages arrows, Home/End, typeahead and RTL navigation. Tabs and panels have linked IDs and selected state; moving selection away from focused panel content returns focus to the new tab.',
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
