import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './link-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { DsyLink } from '@ngx-daisy/cdk/link';

@Component({
  selector: 'demo-link-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyLink,
  ],
  templateUrl: './link-demo.html',
  styleUrl: './link-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class LinkDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly linkInContext = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'link-overview', label: 'Overview' },
    { id: 'link-start', label: 'Get started' },
    { id: 'link-playground', label: 'Playground' },
    { id: 'link-examples', label: 'Colors and behavior' },
  ]);
}
