import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './dropdown-documentation.code';
import { playground } from './playground';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import {
  DsyDropdown,
  DsyDropdownTrigger,
  DsyDropdownContent,
  DsyDropdownItem,
  DsyDropdownPlacement,
  DsyDropdownAlign,
} from '@ngx-daisy/cdk/dropdown';
@Component({
  selector: 'demo-dropdown-demo',
  standalone: true,
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    InlinePreviewShell,
    DocumentationPage,
    ComponentDocumentation,
    Playground,
    DsyButton,
    DsyDropdown,
    DsyDropdownTrigger,
    DsyDropdownContent,
    DsyDropdownItem,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './dropdown-demo.html',
  styleUrl: './dropdown-demo.scss',
})
export class DropdownDemo {
  readonly playground = playground;
  readonly starter = playground.inlinePreviews[0];
  readonly preferences = playground.inlinePreviews[1];
  readonly documentation = documentation;
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'dropdown-overview', label: 'Overview' },
    { id: 'dropdown-start', label: 'Get started' },
    { id: 'dropdown-playground', label: 'Playground' },
    { id: 'dropdown-examples', label: 'UI examples' },
  ]);
  readonly selection = signal('Nothing selected');
  readonly placement = signal<DsyDropdownPlacement>('bottom');
  readonly align = signal<DsyDropdownAlign>('start');
  readonly placements = ['bottom', 'top', 'left', 'right'] as const;
  readonly alignments = ['start', 'center', 'end'] as const;
}
