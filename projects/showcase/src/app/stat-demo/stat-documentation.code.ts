import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'stat',
  entryPoint: '@ngx-daisy/cdk/stat',
  summary: 'Summarize a metric with its title, value, description and optional figure or action.',
  usage: [
    'Use a clear label and unit for each value. Name the current period and the comparison period when describing a trend.',
  ],
  angular: [
    'Bind the metric and its comparison from application data. Keep the label, value, and comparison together in one stat.',
  ],
  styling: [
    'Choose horizontal groups to compare metrics side by side and vertical groups to fit a narrow column. Give long descriptions room to wrap.',
  ],
  accessibility: [
    'State the trend in text, such as 8 minutes faster than last week. Give any horizontal scroll area a name and make it focusable so people can reach all the metrics.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'stat-example.ts',
      language: 'typescript',
      content:
        "import { Component } from '@angular/core';\nimport {\n  DsyStats,\n  DsyStat,\n  DsyStatTitle,\n  DsyStatValue,\n  DsyStatDesc,\n} from '@ngx-daisy/cdk/stat';\n\n@Component({\n  selector: 'app-stat-example',\n  imports: [DsyStats, DsyStat, DsyStatTitle, DsyStatValue, DsyStatDesc],\n  template: `\n    <div dsyStats>\n      <div dsyStat>\n        <div dsyStatTitle>Active projects</div>\n        <div dsyStatValue>24</div>\n        <div dsyStatDesc>4 more than last month</div>\n      </div>\n    </div>\n  `,\n})\nexport class StatUsageExample {}\n",
    },
  ],
} satisfies ComponentDocumentationContent;
