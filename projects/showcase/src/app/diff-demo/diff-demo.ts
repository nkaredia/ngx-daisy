import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './diff-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation, signal } from '@angular/core';
import { DsyDiff } from '@ngx-daisy/cdk/diff';

@Component({
  selector: 'demo-diff-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyDiff,
  ],
  templateUrl: './diff-demo.html',
  styleUrl: './diff-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DiffDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly illustrationTreatment = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'diff-overview', label: 'Overview' },
    { id: 'diff-start', label: 'Get started' },
    { id: 'diff-playground', label: 'Playground' },
    { id: 'diff-examples', label: 'Theme comparison' },
  ]);
  readonly position = signal(50);
}
