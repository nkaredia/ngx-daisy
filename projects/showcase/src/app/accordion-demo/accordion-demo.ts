import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './accordion-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'demo-accordion-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    RouterLink,
  ],
  templateUrl: './accordion-demo.html',
  styleUrl: './accordion-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class AccordionDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly orderHelp = playground.inlinePreviews[0];
  readonly releaseChecklist = playground.inlinePreviews[1];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'accordion-overview', label: 'Overview' },
    { id: 'accordion-start', label: 'Get started' },
    { id: 'accordion-playground', label: 'Playground' },
    { id: 'accordion-examples', label: 'Multiple panels' },
  ]);
}
