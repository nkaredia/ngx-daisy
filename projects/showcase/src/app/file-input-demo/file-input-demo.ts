import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './file-input-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyFileInput } from '@ngx-daisy/cdk/file-input';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
@Component({
  providers: providePlayground(playground),
  selector: 'demo-file-input-demo',
  standalone: true,
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    FormField,
    ReactiveFormsModule,
    DsyFormField,
    DsyHint,
    DsyButton,
    DsyFileInput,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './file-input-demo.html',
  styleUrl: './file-input-demo.scss',
})
export class FileInputDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'file-input-overview', label: 'Overview' },
    { id: 'file-input-start', label: 'Get started' },
    { id: 'file-input-playground', label: 'Playground' },
    { id: 'file-input-examples', label: 'UI examples' },
  ]);
  readonly model = signal<{ value: readonly File[] | null }>({ value: [] });
  readonly fields = form(this.model);
  readonly reactive = new FormControl<readonly File[] | null>([]);
}
