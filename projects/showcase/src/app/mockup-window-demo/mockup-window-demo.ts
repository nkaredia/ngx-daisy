import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './mockup-window-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { DsyMockupWindow } from '@ngx-daisy/cdk/mockup-window';

@Component({
  selector: 'demo-mockup-window-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyMockupWindow,
  ],
  templateUrl: './mockup-window-demo.html',
  styleUrl: './mockup-window-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class MockupWindowDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'mockup-window-overview', label: 'Overview' },
    { id: 'mockup-window-start', label: 'Get started' },
    { id: 'mockup-window-playground', label: 'Playground' },
    { id: 'mockup-window-examples', label: 'Desktop preview' },
  ]);
}
