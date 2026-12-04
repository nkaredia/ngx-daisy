import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './text-rotate-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation, signal } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyTextRotate } from '@ngx-daisy/cdk/text-rotate';

@Component({
  selector: 'demo-text-rotate-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyButton,
    DsyTextRotate,
  ],
  templateUrl: './text-rotate-demo.html',
  styleUrl: './text-rotate-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TextRotateDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly weeklyFocus = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'text-rotate-overview', label: 'Overview' },
    { id: 'text-rotate-start', label: 'Get started' },
    { id: 'text-rotate-playground', label: 'Playground' },
    { id: 'text-rotate-examples', label: 'Headlines' },
  ]);
  readonly words = ['accessible', 'flexible', 'beautiful'];
  readonly playing = signal(false);
}
