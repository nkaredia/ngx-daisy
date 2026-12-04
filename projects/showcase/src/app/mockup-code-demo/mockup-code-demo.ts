import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './mockup-code-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { DsyMockupCode, DsyCodeLine } from '@ngx-daisy/cdk/mockup-code';

@Component({
  selector: 'demo-mockup-code-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyMockupCode,
    DsyCodeLine,
  ],
  templateUrl: './mockup-code-demo.html',
  styleUrl: './mockup-code-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class MockupCodeDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'mockup-code-overview', label: 'Overview' },
    { id: 'mockup-code-start', label: 'Get started' },
    { id: 'mockup-code-playground', label: 'Playground' },
    { id: 'mockup-code-examples', label: 'Command sequence' },
  ]);
}
