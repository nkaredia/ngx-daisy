import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { documentation } from './searchable-select-documentation.code';

@Component({
  selector: 'demo-searchable-select-demo',
  standalone: true,
  providers: providePlayground(playground),
  imports: [
    ComponentDocumentation,
    DocumentationHeader,
    DocumentationPage,
    InlinePreviewShell,
    Playground,
  ],
  templateUrl: './searchable-select-demo.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class SearchableSelectDemo {
  protected readonly playground = playground;
  protected readonly documentation = documentation;
  protected readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'searchable-select-overview', label: 'Overview' },
    { id: 'searchable-select-examples', label: 'Get started' },
    { id: 'searchable-select-playground', label: 'Playground' },
  ]);
}
