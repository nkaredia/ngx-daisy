import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'megamenu',
  entryPoint: '@ngx-daisy/cdk/megamenu',
  summary: 'Organize grouped navigation links in connected nonmodal panels.',
  usage: [
    'Use a megamenu when a top-level category needs several destinations. Give each group a short heading and keep link text specific.',
    'Choose auto for compact panels or wide and full when groups need room to sit together. Use vertical when the triggers need to stack.',
  ],
  angular: [
    'Project each category with ng-template dsyMegamenuItem and use RouterLink or href for the destinations. activeIndex is the index of the open panel or null when all panels are closed.',
  ],
  styling: [
    'Use buttonClass for triggers and panelClass for the overlay. Apply styles to the panel class directly because CDK renders it outside the authored container.',
  ],
  accessibility: [
    'Use ordinary links in the panel. Opening moves focus into the panel. Escape closes it and returns focus to the trigger.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'megamenu-example.ts',
      language: 'typescript',
      content:
        'import { Component } from \'@angular/core\';\nimport { DsyMegamenu, DsyMegamenuItem } from \'@ngx-daisy/cdk/megamenu\';\n\n@Component({\n  selector: \'app-megamenu-example\',\n  imports: [DsyMegamenu, DsyMegamenuItem],\n  template: `\n    <dsy-megamenu label="Main navigation" width="wide"\n      ><ng-template dsyMegamenuItem="Products"\n        ><h3>Explore products</h3>\n        <a href="/products">All products</a></ng-template\n      ><ng-template dsyMegamenuItem="Resources"\n        ><a href="/guides">Guides</a></ng-template\n      ></dsy-megamenu\n    >\n  `,\n})\nexport class MegamenuUsageExample {}\n',
    },
  ],
} satisfies ComponentDocumentationContent;
