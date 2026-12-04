import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './steps-documentation.code';
import { playground } from './playground';
import { playground as workflow } from './workflow/playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'demo-steps-demo',
  providers: providePlayground(playground, workflow),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
  ],
  templateUrl: './steps-demo.html',
  styleUrl: './steps-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class StepsDemo {
  readonly playground = playground;
  readonly workflow = workflow;
  readonly documentation = documentation;
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'steps-overview', label: 'Overview' },
    { id: 'steps-playground', label: 'Progress list' },
    { id: 'stepper-examples', label: 'Validated workflow' },
    { id: 'stepper-playground', label: 'Playground' },
  ]);
}
