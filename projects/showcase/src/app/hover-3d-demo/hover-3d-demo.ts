import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './hover-3d-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation, signal } from '@angular/core';
import { DsyHover3d } from '@ngx-daisy/cdk/hover-3d';

@Component({
  selector: 'demo-hover-3d-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyHover3d,
  ],
  templateUrl: './hover-3d-demo.html',
  styleUrl: './hover-3d-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class Hover3DDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly coastalTrailGuide = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'hover-3d-overview', label: 'Overview' },
    { id: 'hover-3d-start', label: 'Get started' },
    { id: 'hover-3d-playground', label: 'Playground' },
    { id: 'hover-3d-examples', label: 'Interactive card' },
  ]);
  readonly saved = signal(false);
  readonly toggle = (v: boolean) => !v;
}
