import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './filter-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { DsyFilter } from '@ngx-daisy/cdk/filter';
@Component({
  providers: providePlayground(playground),
  selector: 'demo-filter-demo',
  standalone: true,
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    FormField,
    ReactiveFormsModule,
    DsyFilter,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './filter-demo.html',
  styleUrl: './filter-demo.scss',
})
export class FilterDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'filter-overview', label: 'Overview' },
    { id: 'filter-start', label: 'Get started' },
    { id: 'filter-playground', label: 'Playground' },
    { id: 'filter-examples', label: 'UI examples' },
  ]);
  readonly model = signal<{ value: string | null }>({ value: null });
  readonly fields = form(this.model);
  readonly reactive = new FormControl<string | null>(null);
  readonly options = [
    { value: 'all', label: 'All projects' },
    { value: 'active', label: 'Active' },
    { value: 'archived', label: 'Archived' },
  ];
}
