import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { documentation } from './autocomplete-documentation.code';
import { playground } from './playground';

@Component({
  selector: 'demo-autocomplete-demo',
  standalone: true,
  providers: providePlayground(playground),
  imports: [
    ComponentDocumentation,
    DocumentationHeader,
    DocumentationPage,
    InlinePreviewShell,
    Playground,
  ],
  templateUrl: './autocomplete-demo.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class AutocompleteDemo {
  protected readonly playground = playground;
  protected readonly documentation = documentation;
  protected readonly starter = playground.inlinePreviews[0];
  protected readonly examples = playground.inlinePreviews.slice(1);
  protected readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'autocomplete-overview', label: 'Overview' },
    { id: 'autocomplete-start', label: 'Get started' },
    { id: 'autocomplete-playground', label: 'Playground' },
    { id: 'autocomplete-examples', label: 'Times and templates' },
  ]);
}
