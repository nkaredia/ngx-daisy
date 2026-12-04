import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './aura-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { DsyAura } from '@ngx-daisy/cdk/aura';

@Component({
  selector: 'demo-aura-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyAura,
  ],
  templateUrl: './aura-demo.html',
  styleUrl: './aura-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class AuraDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly featuredWorkshop = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'aura-overview', label: 'Overview' },
    { id: 'aura-start', label: 'Get started' },
    { id: 'aura-playground', label: 'Playground' },
    { id: 'aura-examples', label: 'Finishes and effects' },
  ]);
}
