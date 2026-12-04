import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { providePlayground } from '../playground/provide-playground';
import { documentation } from './input-masking-documentation.code';
import { maskingSections, playground } from './playground';

@Component({
  selector: 'demo-input-masking-demo',
  imports: [ComponentDocumentation, DocumentationHeader, DocumentationPage, InlinePreviewShell],
  providers: providePlayground(playground),
  templateUrl: './input-masking-demo.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class InputMaskingDemo {
  protected readonly documentation = documentation;
  protected readonly playground = playground;
  protected readonly sections = maskingSections.map((section) => ({
    ...section,
    examples: playground.inlinePreviews.filter((preview) => preview.section === section.id),
  }));
  protected readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'input-masking-overview', label: 'Overview' },
    ...maskingSections,
  ]);
}
