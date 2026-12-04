import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './dock-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation, signal } from '@angular/core';
import { LucideActivity, LucideHouse, LucideLayoutGrid, LucideSettings } from '@lucide/angular';
import { DsyDock, DsyDockItem, DsyDockLabel } from '@ngx-daisy/cdk/dock';

@Component({
  selector: 'demo-dock-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyDock,
    DsyDockItem,
    DsyDockLabel,
    LucideActivity,
    LucideHouse,
    LucideLayoutGrid,
    LucideSettings,
  ],
  templateUrl: './dock-demo.html',
  styleUrl: './dock-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DockDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly destinationDock = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'dock-overview', label: 'Overview' },
    { id: 'dock-start', label: 'Get started' },
    { id: 'dock-playground', label: 'Playground' },
    { id: 'dock-examples', label: 'Workspace views' },
  ]);
  readonly selected = signal('Home');
}
