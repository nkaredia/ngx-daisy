import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './skeleton-documentation.code';
import { playground } from './playground';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  signal,
  inject,
  DestroyRef,
} from '@angular/core';
import { DsySkeleton } from '@ngx-daisy/cdk/skeleton';

@Component({
  providers: providePlayground(playground),
  selector: 'demo-skeleton-demo',
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    Playground,
    InlinePreviewShell,
    DsySkeleton,
  ],
  templateUrl: './skeleton-demo.html',
  styleUrl: './skeleton-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class SkeletonDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'skeleton-overview', label: 'Overview' },
    { id: 'skeleton-start', label: 'Get started' },
    { id: 'skeleton-playground', label: 'Playground' },
    { id: 'skeleton-examples', label: 'Placeholder variants' },
  ]);
  readonly loading = signal(true);
  readonly toggle = (v: boolean) => !v;
}
