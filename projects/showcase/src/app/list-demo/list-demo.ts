import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './list-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { playground as treePlayground } from './tree/playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { DsyList, DsyListRow, DsyListGrow, DsyListWrap } from '@ngx-daisy/cdk/list';

@Component({
  selector: 'demo-list-demo',
  providers: providePlayground(playground, treePlayground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyList,
    DsyListRow,
    DsyListGrow,
    DsyListWrap,
  ],
  templateUrl: './list-demo.html',
  styleUrl: './list-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ListDemo {
  readonly playground = playground;
  readonly treePlayground = treePlayground;
  readonly documentedComponents = {
    ...playground,
    components: [...playground.components, ...treePlayground.components],
  };
  readonly documentation = documentation;
  readonly releaseQueue = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'list-overview', label: 'Overview' },
    { id: 'list-start', label: 'Get started' },
    { id: 'list-playground', label: 'Playground' },
    { id: 'list-examples', label: 'Activity rows' },
    { id: 'list-tree', label: 'Tree playground' },
  ]);
}
