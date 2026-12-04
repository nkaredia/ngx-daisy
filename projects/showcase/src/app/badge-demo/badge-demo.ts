import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './badge-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { playground as chipPlayground } from './chips/playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { DsyBadge } from '@ngx-daisy/cdk/badge';

@Component({
  selector: 'demo-badge-demo',
  providers: providePlayground(playground, chipPlayground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyBadge,
  ],
  templateUrl: './badge-demo.html',
  styleUrl: './badge-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class BadgeDemo {
  readonly playground = playground;
  readonly chipPlayground = chipPlayground;
  readonly apiPlayground = {
    ...playground,
    components: [...playground.components, ...chipPlayground.components],
  };
  readonly documentation = documentation;
  readonly releaseApprovals = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'badge-overview', label: 'Overview' },
    { id: 'badge-start', label: 'Get started' },
    { id: 'badge-playground', label: 'Playground' },
    { id: 'badge-examples', label: 'Badge variants' },
    { id: 'badge-chips', label: 'Chips' },
  ]);
}
