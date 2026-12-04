import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './avatar-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'demo-avatar-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
  ],
  templateUrl: './avatar-demo.html',
  styleUrl: './avatar-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class AvatarDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly memberProfile = playground.inlinePreviews[0];
  readonly variations = playground.inlinePreviews.slice(1);
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'avatar-overview', label: 'Overview' },
    { id: 'avatar-start', label: 'Get started' },
    { id: 'avatar-playground', label: 'Playground' },
    { id: 'avatar-examples', label: 'Presence and groups' },
  ]);
}
