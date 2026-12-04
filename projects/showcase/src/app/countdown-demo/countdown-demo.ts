import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './countdown-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  signal,
  computed,
} from '@angular/core';
import { DsyCountdown } from '@ngx-daisy/cdk/countdown';

@Component({
  selector: 'demo-countdown-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyCountdown,
  ],
  templateUrl: './countdown-demo.html',
  styleUrl: './countdown-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class CountdownDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly workshopCountdown = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'countdown-overview', label: 'Overview' },
    { id: 'countdown-start', label: 'Get started' },
    { id: 'countdown-playground', label: 'Playground' },
    { id: 'countdown-examples', label: 'Updating values' },
  ]);
  readonly remaining = signal(3665);
  readonly hours = computed(() => Math.floor(this.remaining() / 3600));
  readonly minutes = computed(() => Math.floor(this.remaining() / 60) % 60);
  readonly seconds = computed(() => this.remaining() % 60);
  tick() {
    this.remaining.update((v) => Math.max(0, v - 1));
  }
}
