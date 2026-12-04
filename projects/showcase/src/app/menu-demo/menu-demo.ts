import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './menu-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation, signal } from '@angular/core';
import { DsyMenu, DsyMenuItem, DsyMenuTitle, DsyMenuSubmenu } from '@ngx-daisy/cdk/menu';

@Component({
  selector: 'demo-menu-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyMenu,
    DsyMenuItem,
    DsyMenuTitle,
    DsyMenuSubmenu,
  ],
  templateUrl: './menu-demo.html',
  styleUrl: './menu-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class MenuDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly sectionMenu = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'menu-overview', label: 'Overview' },
    { id: 'menu-start', label: 'Get started' },
    { id: 'menu-playground', label: 'Playground' },
    { id: 'menu-examples', label: 'Menu layouts' },
  ]);
  readonly expanded = signal(true);
}
