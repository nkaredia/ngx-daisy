import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './swap-documentation.code';
import { playground } from './playground';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DsySwap } from '@ngx-daisy/cdk/swap';
import { LucideLaugh, LucideSmile, LucideVolume2, LucideVolumeX } from '@lucide/angular';
@Component({
  selector: 'demo-swap-demo',
  standalone: true,
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    Playground,
    InlinePreviewShell,
    DsySwap,
    FormsModule,
    LucideLaugh,
    LucideSmile,
    LucideVolume2,
    LucideVolumeX,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './swap-demo.html',
  styleUrl: './swap-demo.scss',
})
export class SwapDemo {
  readonly playground = playground;
  readonly starter = playground.inlinePreviews[0];
  readonly documentation = documentation;
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'swap-overview', label: 'Overview' },
    { id: 'swap-start', label: 'Get started' },
    { id: 'swap-playground', label: 'Playground' },
    { id: 'swap-examples', label: 'UI examples' },
  ]);
  readonly sound = signal(false);
  readonly formValue = signal(true);
  readonly disabled = signal(false);
}
