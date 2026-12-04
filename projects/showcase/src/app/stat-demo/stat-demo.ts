import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { LucideArrowUpRight } from '@lucide/angular';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './stat-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import {
  DsyStats,
  DsyStat,
  DsyStatTitle,
  DsyStatValue,
  DsyStatDesc,
  DsyStatFigure,
  DsyStatActions,
} from '@ngx-daisy/cdk/stat';

@Component({
  selector: 'demo-stat-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    LucideArrowUpRight,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyStats,
    DsyStat,
    DsyStatTitle,
    DsyStatValue,
    DsyStatDesc,
    DsyStatFigure,
    DsyStatActions,
  ],
  templateUrl: './stat-demo.html',
  styleUrl: './stat-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class StatDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly responseTime = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'stat-overview', label: 'Overview' },
    { id: 'stat-start', label: 'Get started' },
    { id: 'stat-playground', label: 'Playground' },
    { id: 'stat-examples', label: 'Grouped metrics' },
  ]);
}
