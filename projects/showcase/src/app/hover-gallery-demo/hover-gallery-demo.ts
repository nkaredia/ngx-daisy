import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './hover-gallery-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation, signal } from '@angular/core';
import { DsyHoverGallery } from '@ngx-daisy/cdk/hover-gallery';

@Component({
  selector: 'demo-hover-gallery-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyHoverGallery,
  ],
  templateUrl: './hover-gallery-demo.html',
  styleUrl: './hover-gallery-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class HoverGalleryDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly trailViews = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'hover-gallery-overview', label: 'Overview' },
    { id: 'hover-gallery-start', label: 'Get started' },
    { id: 'hover-gallery-playground', label: 'Playground' },
    { id: 'hover-gallery-examples', label: 'Gallery captions' },
  ]);
  readonly selected = signal(0);
  readonly images = [
    { src: '/display/mountain.svg', alt: 'Alpine landscape' },
    { src: '/display/coast.svg', alt: 'Coastal landscape' },
    { src: '/display/desert.svg', alt: 'Desert landscape' },
  ];
}
