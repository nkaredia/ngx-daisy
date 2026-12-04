import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'countdown',
  entryPoint: '@ngx-daisy/cdk/countdown',
  summary: 'Display a changing numeric value with a countdown-style presentation.',
  usage: [
    'Show short time segments or counters. Give each number a visible unit when displaying a duration.',
  ],
  angular: [
    'Bind value to a number from your application. Own the clock and completion behavior in the application, including cleanup if you start an interval. The display clamps numbers to 0–999.',
  ],
  styling: [
    'Use digits to set the displayed width and pad shorter values. Style the number with text utilities and let grouped values wrap on narrow screens.',
  ],
  accessibility: [
    'Keep the units next to their numbers. Announce meaningful milestones when needed. Reduced-motion preferences suppress the number transition.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'countdown-example.ts',
      language: 'typescript',
      content:
        "import { Component } from '@angular/core';\nimport { DsyCountdown } from '@ngx-daisy/cdk/countdown';\n\n@Component({\n  selector: 'app-countdown-example',\n  imports: [DsyCountdown],\n  template: ` <p><dsy-countdown [value]=\"42\" [digits]=\"2\" /> seconds remaining</p> `,\n})\nexport class CountdownUsageExample {}\n",
    },
  ],
} satisfies ComponentDocumentationContent;
