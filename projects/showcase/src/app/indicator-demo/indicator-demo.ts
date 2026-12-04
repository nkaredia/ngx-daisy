import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { LucideCircle } from '@lucide/angular';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './indicator-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { DsyIndicator, DsyIndicatorItem } from '@ngx-daisy/cdk/indicator';

@Component({
  selector: 'demo-indicator-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    LucideCircle,
    DocumentationPage,
    ComponentDocumentation,
    Playground,
    InlinePreviewShell,
    DsyIndicator,
    DsyIndicatorItem,
  ],
  templateUrl: './indicator-demo.html',
  styleUrl: './indicator-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class IndicatorDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'indicator-overview', label: 'Overview' },
    { id: 'indicator-start', label: 'Get started' },
    { id: 'indicator-playground', label: 'Playground' },
    { id: 'indicator-examples', label: 'Examples' },
  ]);
}
