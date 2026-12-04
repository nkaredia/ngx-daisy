import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'collapse',
  entryPoint: '@ngx-daisy/cdk/collapse',
  summary: 'Reveal or hide supporting content with an accessible disclosure.',
  usage: [
    'Use one disclosure for independent supporting information and keep essential details outside it. Group related disclosures with DsyAccordion when their expansion needs coordination.',
    'Use a concise title that describes the content. Choose the button-only trigger when the header also contains information or actions that should stay separate from the disclosure.',
  ],
  angular: [
    'Bind opened when your application needs to read or set the expansion state. Project dsyCollapseTitle for richer title content or dsyCollapseHeader for the header in button mode.',
  ],
  styling: [
    'Set indicator to arrow, plus, or none to fit the surrounding interface. Use titleClass and contentClass to style the internal disclosure slots.',
  ],
  accessibility: [
    'Headings expose expanded state and reference the controlled region. Hidden content is inert; closing a panel containing focus restores focus to the heading.',
  ],
  apiNotes: [
    {
      name: 'openedChange',
      description:
        'Two-way model output for expansion changes. disabled blocks user toggles while programmatic model updates remain possible.',
    },
  ],
  files: [
    {
      path: 'collapse-example.ts',
      language: 'typescript',
      content:
        "import { Component, signal } from '@angular/core';\nimport { DsyCollapse } from '@ngx-daisy/cdk/collapse';\n\n@Component({\n  selector: 'app-collapse-example',\n  imports: [DsyCollapse],\n  template: `\n    <dsy-collapse title=\"Shipping details\" [(opened)]=\"opened\"\n      ><p>Orders ship within two business days.</p></dsy-collapse\n    >\n  `,\n})\nexport class CollapseUsageExample {\n  readonly opened = signal(false);\n}\n",
    },
  ],
} satisfies ComponentDocumentationContent;
