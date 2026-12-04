import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './modal-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import {
  DsyModal,
  DsyModalTitle,
  DsyModalContent,
  DsyModalActions,
  DsyModalClose,
  DsyModalPlacement,
} from '@ngx-daisy/cdk/modal';
@Component({
  selector: 'demo-modal-demo',
  standalone: true,
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyButton,
    DsyModal,
    DsyModalTitle,
    DsyModalContent,
    DsyModalActions,
    DsyModalClose,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './modal-demo.html',
  styleUrl: './modal-demo.scss',
})
export class ModalDemo {
  readonly playground = playground;
  readonly starter = playground.inlinePreviews[0];
  readonly componentDialog = playground.inlinePreviews[1];
  readonly documentation = documentation;
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'modal-overview', label: 'Overview' },
    { id: 'modal-start', label: 'Get started' },
    { id: 'modal-playground', label: 'Playground' },
    { id: 'modal-examples', label: 'UI examples' },
  ]);
  readonly placement = signal<DsyModalPlacement>('middle');
  readonly locked = signal(false);
  readonly result = signal('No result yet');
  readonly placements = ['middle', 'top', 'bottom', 'start', 'end'] as const;
}
