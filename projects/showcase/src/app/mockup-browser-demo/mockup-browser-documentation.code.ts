import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'mockup-browser',
  entryPoint: '@ngx-daisy/cdk/mockup-browser',
  summary: 'Frame a preview in a decorative browser window.',
  usage: [
    'Use a browser frame to show a web page in context. Put a sample URL in the toolbar and keep the live preview content in its own region below.',
  ],
  angular: [
    'Project ordinary Angular content into DsyMockupBrowser and place DsyBrowserToolbar first. The preview shares the surrounding page’s Angular context. Use an iframe when the content needs an isolated browsing context.',
  ],
  styling: [
    'Use a theme surface token for the frame and a separate surface for the page body. Allow the sample URL to truncate when the toolbar narrows.',
  ],
  accessibility: [
    'Keep a decorative address unfocusable. Give any functional actions inside the content the same labels and keyboard behavior they use on a regular page.',
  ],
  apiNotes: [],
  files: [
    {
      path: 'mockup-browser-example.ts',
      language: 'typescript',
      content:
        "import { Component } from '@angular/core';\nimport { DsyMockupBrowser, DsyBrowserToolbar } from '@ngx-daisy/cdk/mockup-browser';\n\n@Component({\n  selector: 'app-mockup-browser-example',\n  imports: [DsyMockupBrowser, DsyBrowserToolbar],\n  template: `\n    <div dsyMockupBrowser class=\"border border-base-300\">\n      <div dsyBrowserToolbar>example.com</div>\n      <div class=\"bg-base-200 p-8\">Application preview</div>\n    </div>\n  `,\n})\nexport class MockupBrowserUsageExample {}\n",
    },
  ],
} satisfies ComponentDocumentationContent;
