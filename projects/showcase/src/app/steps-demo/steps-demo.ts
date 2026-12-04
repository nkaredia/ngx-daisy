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
import { DsySteps, DsyStep } from '@ngx-daisy/cdk/steps';

@Component({
  selector: 'demo-steps-demo',
  providers: providePlayground(playground, workflow),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsySteps,
    DsyStep,
  ],
  templateUrl: './steps-demo.html',
  styleUrl: './steps-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class StepsDemo {
  readonly playground = playground;
  readonly workflow = workflow;
  readonly api = { ...playground, components: [...playground.components, ...workflow.components] };
  readonly documentation = documentation;
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'steps-overview', label: 'Overview' },
    { id: 'steps-playground', label: 'Progress display' },
    { id: 'stepper-playground', label: 'Interactive workflow' },
  ]);
}
