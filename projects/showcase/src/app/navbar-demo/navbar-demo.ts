import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './navbar-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation, signal } from '@angular/core';
import { DsyNavbar, DsyNavbarStart, DsyNavbarCenter, DsyNavbarEnd } from '@ngx-daisy/cdk/navbar';

@Component({
  selector: 'demo-navbar-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyNavbar,
    DsyNavbarStart,
    DsyNavbarCenter,
    DsyNavbarEnd,
  ],
  templateUrl: './navbar-demo.html',
  styleUrl: './navbar-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NavbarDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly guideNavbar = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'navbar-overview', label: 'Overview' },
    { id: 'navbar-start', label: 'Get started' },
    { id: 'navbar-playground', label: 'Playground' },
    { id: 'navbar-examples', label: 'Header with an action' },
  ]);
  readonly signedIn = signal(false);
  readonly toggle = (v: boolean) => !v;
}
