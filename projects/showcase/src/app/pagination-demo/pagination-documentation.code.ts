import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'pagination',
  entryPoint: '@ngx-daisy/cdk/pagination',
  summary: 'Navigate a bounded result set with compact page controls.',
  usage: [
    'Use pagination when results have stable page boundaries. Show the visible result range alongside the controls so readers can see what changed.',
    'When each page has its own URL, use links so readers can bookmark or open a specific page directly.',
  ],
  angular: [
    'Bind the zero-based pageIndex to select a slice of local results. With server data, use pageChange to request the selected page and bind length to the total result count.',
  ],
  styling: [
    'Place the controls near the result list and let their container fit the available width. Use size to match nearby controls.',
  ],
  accessibility: [
    'Give the navigation a label that identifies its results when a page has multiple paginators. The current page is identified with aria-current and the boundary buttons disable when no page exists in that direction.',
    'If results update in place, announce a short result range with a polite status message.',
  ],
  apiNotes: [
    {
      name: 'pageChange',
      description:
        'Emits DsyPageEvent on user changes. Updating input bounds adjusts the displayed index without emitting a user event.',
    },
  ],
  files: [
    {
      path: 'pagination-example.ts',
      language: 'typescript',
      content:
        'import { Component, signal } from \'@angular/core\';\nimport { DsyPagination } from \'@ngx-daisy/cdk/pagination\';\n\n@Component({\n  selector: \'app-pagination-example\',\n  imports: [DsyPagination],\n  template: `\n    <dsy-pagination\n      [length]="120"\n      [pageSize]="10"\n      [(pageIndex)]="page"\n      label="Project pages"\n    />\n    <p>Page {{ page() + 1 }}</p>\n  `,\n})\nexport class PaginationUsageExample {\n  readonly page = signal(0);\n}\n',
    },
  ],
} satisfies ComponentDocumentationContent;
