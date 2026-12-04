import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './status-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { DsyStatus } from '@ngx-daisy/cdk/status';

@Component({
  selector: 'demo-status-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyStatus,
  ],
  templateUrl: './status-demo.html',
  styleUrl: './status-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class StatusDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly serviceStatusList = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'status-overview', label: 'Overview' },
    { id: 'status-start', label: 'Get started' },
    { id: 'status-playground', label: 'Playground' },
    { id: 'status-examples', label: 'Colors and sizes' },
  ]);
}
