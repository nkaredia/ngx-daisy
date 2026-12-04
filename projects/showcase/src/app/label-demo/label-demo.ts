import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './label-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyFloatingLabel, DsyLabel, DsyNativeLabel } from '@ngx-daisy/cdk/label';
@Component({
  providers: providePlayground(playground),
  selector: 'demo-label-demo',
  standalone: true,
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    FormField,
    DsyFormField,
    DsyHint,
    DsyLabel,
    DsyNativeLabel,
    DsyFloatingLabel,
    DsyInput,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './label-demo.html',
  styleUrl: './label-demo.scss',
})
export class LabelDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'label-overview', label: 'Overview' },
    { id: 'label-start', label: 'Get started' },
    { id: 'label-playground', label: 'Playground' },
    { id: 'label-examples', label: 'UI examples' },
  ]);
  readonly model = signal({ name: '', floating: '' });
  readonly fields = form(this.model);
}
