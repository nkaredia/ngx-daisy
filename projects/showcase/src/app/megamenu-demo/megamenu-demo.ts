import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './megamenu-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation, inject } from '@angular/core';
import { DsyMegamenu, DsyMegamenuItem } from '@ngx-daisy/cdk/megamenu';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
@Component({
  selector: 'demo-megamenu-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyMegamenu,
    DsyMegamenuItem,
  ],
  templateUrl: './megamenu-demo.html',
  styleUrl: './megamenu-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class MegamenuDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly guideMegamenu = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'megamenu-overview', label: 'Overview' },
    { id: 'megamenu-start', label: 'Get started' },
    { id: 'megamenu-playground', label: 'Playground' },
    { id: 'megamenu-examples', label: 'Wide panels' },
  ]);
  readonly vertical = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 640px)')
      .pipe(map((state) => state.matches)),
    { initialValue: false },
  );
}
