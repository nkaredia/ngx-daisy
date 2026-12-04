import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './pagination-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { playground } from './playground';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation, signal } from '@angular/core';
import { DsyPagination } from '@ngx-daisy/cdk/pagination';

@Component({
  selector: 'demo-pagination-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyPagination,
  ],
  templateUrl: './pagination-demo.html',
  styleUrl: './pagination-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class PaginationDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly releaseNotePages = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'pagination-overview', label: 'Overview' },
    { id: 'pagination-start', label: 'Get started' },
    { id: 'pagination-playground', label: 'Playground' },
    { id: 'pagination-examples', label: 'Page boundaries' },
  ]);
  readonly page = signal(0);
  readonly changes = signal(0);
  readonly increment = (n: number) => n + 1;
}
