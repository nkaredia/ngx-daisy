import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'timeline',
  entryPoint: '@ngx-daisy/cdk/timeline',
  summary: 'Display milestones or events in chronological order.',
  usage: [
    'Use a vertical timeline for histories that have dates and descriptions. A horizontal layout works for a short sequence with room to scan across it.',
  ],
  angular: [
    'Render an ordered list for chronological records. Put dates in a time element with a machine-readable datetime value and project titles or descriptions into the matching event.',
  ],
  styling: [
    'Use compact to keep details together on one side. Use snapIcon when you want the marker aligned toward the start of its event.',
    'If a horizontal timeline needs more width, provide a labelled scroll region around the list so the surrounding page fits.',
  ],
  accessibility: [
    'Keep chronological order in the markup and write event names and dates in text. Hide decorative markers and connector lines from assistive technology.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'timeline-example.ts',
      language: 'typescript',
      content:
        'import { Component } from \'@angular/core\';\nimport { LucideCircle } from \'@lucide/angular\';\nimport {\n  DsyTimeline,\n  DsyTimelineStart,\n  DsyTimelineMiddle,\n  DsyTimelineEnd,\n  DsyTimelineBox,\n} from \'@ngx-daisy/cdk/timeline\';\n\n@Component({\n  selector: \'app-timeline-example\',\n  imports: [\n    LucideCircle,\n    DsyTimeline,\n    DsyTimelineStart,\n    DsyTimelineMiddle,\n    DsyTimelineEnd,\n    DsyTimelineBox,\n  ],\n  template: `\n    <ol dsyTimeline orientation="vertical" role="list">\n      <li>\n        <div dsyTimelineStart><time datetime="2026-10-20">October 20</time></div>\n        <div dsyTimelineMiddle aria-hidden="true">\n          <svg lucideCircle size="1em" aria-hidden="true"></svg>\n        </div>\n        <div dsyTimelineEnd dsyTimelineBox>Project launched</div>\n      </li>\n    </ol>\n  `,\n})\nexport class TimelineUsageExample {}\n',
    },
  ],
} satisfies ComponentDocumentationContent;
