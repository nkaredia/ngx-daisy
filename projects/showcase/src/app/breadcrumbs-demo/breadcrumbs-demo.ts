import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './breadcrumbs-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { DsyBreadcrumbs } from '@ngx-daisy/cdk/breadcrumbs';

@Component({
  selector: 'demo-breadcrumbs-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyBreadcrumbs,
  ],
  templateUrl: './breadcrumbs-demo.html',
  styleUrl: './breadcrumbs-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class BreadcrumbsDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly showcaseTrail = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'breadcrumbs-overview', label: 'Overview' },
    { id: 'breadcrumbs-start', label: 'Get started' },
    { id: 'breadcrumbs-playground', label: 'Playground' },
    { id: 'breadcrumbs-examples', label: 'Long trails' },
  ]);
}
