import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './join-documentation.code';
import { playground } from './playground';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { Component, ChangeDetectionStrategy, ViewEncapsulation, signal } from '@angular/core';
import { DsyJoin, DsyJoinItem } from '@ngx-daisy/cdk/join';

@Component({
  selector: 'demo-join-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyJoin,
    DsyJoinItem,
    DsyButton,
  ],
  templateUrl: './join-demo.html',
  styleUrl: './join-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class JoinDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly commandToolbar = playground.inlinePreviews[1];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'join-overview', label: 'Overview' },
    { id: 'join-start', label: 'Get started' },
    { id: 'join-playground', label: 'Playground' },
    { id: 'join-examples', label: 'Examples' },
  ]);
  readonly selected = signal('Day');
}
