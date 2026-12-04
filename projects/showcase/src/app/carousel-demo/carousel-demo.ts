import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './carousel-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'demo-carousel-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
  ],
  templateUrl: './carousel-demo.html',
  styleUrl: './carousel-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class CarouselDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly featuredDestinations = playground.inlinePreviews[0];
  readonly dayTripRail = playground.inlinePreviews[1];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'carousel-overview', label: 'Overview' },
    { id: 'carousel-start', label: 'Get started' },
    { id: 'carousel-playground', label: 'Playground' },
    { id: 'carousel-examples', label: 'Scrolling cards' },
  ]);
}
