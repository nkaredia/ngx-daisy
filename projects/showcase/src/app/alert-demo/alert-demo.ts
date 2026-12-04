import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { LucideCheck, LucideX } from '@lucide/angular';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './alert-documentation.code';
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
import { DsyAlert } from '@ngx-daisy/cdk/alert';

@Component({
  providers: providePlayground(playground),
  selector: 'demo-alert-demo',
  imports: [
    DocumentationHeader,
    LucideCheck,
    LucideX,
    DocumentationPage,
    ComponentDocumentation,
    Playground,
    InlinePreviewShell,
    DsyAlert,
  ],
  templateUrl: './alert-demo.html',
  styleUrl: './alert-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class AlertDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'alert-overview', label: 'Overview' },
    { id: 'alert-start', label: 'Get started' },
    { id: 'alert-playground', label: 'Playground' },
    { id: 'alert-examples', label: 'Variants' },
  ]);
}
