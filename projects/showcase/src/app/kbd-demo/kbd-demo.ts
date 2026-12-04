import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { LucidePlus } from '@lucide/angular';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './kbd-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { DsyKbd } from '@ngx-daisy/cdk/kbd';

@Component({
  selector: 'demo-kbd-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    LucidePlus,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyKbd,
  ],
  templateUrl: './kbd-demo.html',
  styleUrl: './kbd-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class KbdDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly editingKeys = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'kbd-overview', label: 'Overview' },
    { id: 'kbd-start', label: 'Get started' },
    { id: 'kbd-playground', label: 'Playground' },
    { id: 'kbd-examples', label: 'Platform and size options' },
  ]);
}
