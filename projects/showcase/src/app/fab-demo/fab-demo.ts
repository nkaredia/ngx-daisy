import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import {
  LucidePlus,
  LucideX,
  LucideArrowUpRight,
  LucideCheck,
  LucideCopy,
  LucideDownload,
  LucideMail,
} from '@lucide/angular';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './fab-documentation.code';
import { playground } from './playground';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import {
  DsyFab,
  DsyFabTrigger,
  DsyFabAction,
  DsyFabClose,
  DsyFabMainAction,
} from '@ngx-daisy/cdk/fab';
@Component({
  selector: 'demo-fab-demo',
  standalone: true,
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    LucidePlus,
    LucideX,
    LucideArrowUpRight,
    LucideCheck,
    LucideCopy,
    LucideDownload,
    LucideMail,
    DocumentationPage,
    ComponentDocumentation,
    Playground,
    InlinePreviewShell,
    DsyButton,
    DsyFab,
    DsyFabTrigger,
    DsyFabAction,
    DsyFabClose,
    DsyFabMainAction,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './fab-demo.html',
  styleUrl: './fab-demo.scss',
})
export class FabDemo {
  readonly playground = playground;
  readonly starter = playground.inlinePreviews[0];
  readonly documentation = documentation;
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'fab-overview', label: 'Overview' },
    { id: 'fab-start', label: 'Get started' },
    { id: 'fab-playground', label: 'Playground' },
    { id: 'fab-examples', label: 'UI examples' },
  ]);
  readonly action = signal('Choose an action');
}
