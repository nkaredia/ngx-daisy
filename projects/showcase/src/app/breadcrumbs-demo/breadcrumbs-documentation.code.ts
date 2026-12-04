import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'breadcrumbs',
  entryPoint: '@ngx-daisy/cdk/breadcrumbs',
  summary: 'Show the current page’s position in a navigation hierarchy.',
  usage: [
    'Show the page’s actual hierarchy from its broadest ancestor to the current page. Give ancestors descriptive link text and keep the final item as text.',
  ],
  angular: [
    'DsyBreadcrumbs projects li elements into its internal native list. Use href or RouterLink on ancestor links and keep routing in the app.',
  ],
  styling: [
    'Give the trail a fluid width. A wide trail can scroll horizontally within the component, so keep its container within the viewport.',
  ],
  accessibility: [
    'Set label to identify the breadcrumb landmark. Use aria-current="page" on the last item. When a noninteractive path needs horizontal scrolling, make the named container focusable with tabindex="0".',
  ],
  apiNotes: [],
  files: [
    {
      path: 'breadcrumbs-example.ts',
      language: 'typescript',
      content:
        'import { Component } from \'@angular/core\';\nimport { DsyBreadcrumbs } from \'@ngx-daisy/cdk/breadcrumbs\';\n\n@Component({\n  selector: \'app-breadcrumbs-example\',\n  imports: [DsyBreadcrumbs],\n  template: `\n    <dsy-breadcrumbs label="Breadcrumb"\n      ><li><a href="/">Home</a></li>\n      <li><a href="/projects">Projects</a></li>\n      <li aria-current="page">Website</li></dsy-breadcrumbs\n    >\n  `,\n})\nexport class BreadcrumbsUsageExample {}\n',
    },
  ],
} satisfies ComponentDocumentationContent;
