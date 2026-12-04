import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './footer-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { DsyFooter, DsyFooterTitle } from '@ngx-daisy/cdk/footer';

@Component({
  selector: 'demo-footer-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    Playground,
    InlinePreviewShell,
    DsyFooter,
    DsyFooterTitle,
  ],
  templateUrl: './footer-demo.html',
  styleUrl: './footer-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class FooterDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'footer-overview', label: 'Overview' },
    { id: 'footer-start', label: 'Get started' },
    { id: 'footer-playground', label: 'Playground' },
    { id: 'footer-examples', label: 'Examples' },
  ]);
}
