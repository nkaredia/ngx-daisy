import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { documentation } from './stepper-documentation.code';

@Component({
  selector: 'demo-stepper-demo',
  providers: [providePlayground(playground)],
  imports: [
    ComponentDocumentation,
    DocumentationHeader,
    DocumentationPage,
    InlinePreviewShell,
    Playground,
    RouterLink,
  ],
  templateUrl: './stepper-demo.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class StepperDemo {
  protected readonly playground = playground;
  protected readonly documentation = documentation;
  protected readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'stepper-overview', label: 'Overview' },
    { id: 'stepper-playground', label: 'Playground' },
    { id: 'stepper-examples', label: 'Examples' },
  ]);
}
