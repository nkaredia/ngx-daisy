import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './card-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'demo-card-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
  ],
  templateUrl: './card-demo.html',
  styleUrl: './card-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class CardDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly tripSummary = playground.inlinePreviews[0];
  readonly tripChoices = playground.inlinePreviews[1];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'card-overview', label: 'Overview' },
    { id: 'card-start', label: 'Get started' },
    { id: 'card-playground', label: 'Playground' },
    { id: 'card-examples', label: 'Card layouts' },
  ]);
}
