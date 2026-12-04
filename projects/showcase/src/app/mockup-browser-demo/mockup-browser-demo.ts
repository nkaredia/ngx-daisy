import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './mockup-browser-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation, signal } from '@angular/core';
import { DsyMockupBrowser, DsyBrowserToolbar } from '@ngx-daisy/cdk/mockup-browser';

@Component({
  selector: 'demo-mockup-browser-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyMockupBrowser,
    DsyBrowserToolbar,
  ],
  templateUrl: './mockup-browser-demo.html',
  styleUrl: './mockup-browser-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class MockupBrowserDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'mockup-browser-overview', label: 'Overview' },
    { id: 'mockup-browser-start', label: 'Get started' },
    { id: 'mockup-browser-playground', label: 'Playground' },
    { id: 'mockup-browser-examples', label: 'Application preview' },
  ]);
  readonly clicks = signal(0);
  readonly increment = (n: number) => n + 1;
}
