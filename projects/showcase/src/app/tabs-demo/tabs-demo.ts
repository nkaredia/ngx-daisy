import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './tabs-documentation.code';
import { playground } from './playground';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation, signal } from '@angular/core';
import { DsyTabs, DsyTab, DsyTabPanel } from '@ngx-daisy/cdk/tabs';

@Component({
  selector: 'demo-tabs-demo',
  providers: providePlayground(playground),
  imports: [
    InlinePreviewShell,
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    Playground,
    DsyTabs,
    DsyTab,
    DsyTabPanel,
  ],
  templateUrl: './tabs-demo.html',
  styleUrl: './tabs-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TabsDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly orderServiceTabs = playground.inlinePreviews[0];
  readonly namedTabs = playground.inlinePreviews[1];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'tabs-overview', label: 'Overview' },
    { id: 'tabs-start', label: 'Get started' },
    { id: 'tabs-playground', label: 'Playground' },
    { id: 'tabs-examples', label: 'Selection and layout' },
  ]);
  readonly selected = signal(0);
}
