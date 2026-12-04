import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './fieldset-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyCheckbox } from '@ngx-daisy/cdk/checkbox';
import { DsyFieldset, DsyLegend, DsyFieldsetLabel } from '@ngx-daisy/cdk/fieldset';
import { DsyFormField } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
@Component({
  providers: providePlayground(playground),
  selector: 'demo-fieldset-demo',
  standalone: true,
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    FormField,
    DsyFormField,
    DsyFieldset,
    DsyLegend,
    DsyFieldsetLabel,
    DsyInput,
    DsyCheckbox,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './fieldset-demo.html',
  styleUrl: './fieldset-demo.scss',
})
export class FieldsetDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'fieldset-overview', label: 'Overview' },
    { id: 'fieldset-start', label: 'Get started' },
    { id: 'fieldset-playground', label: 'Playground' },
    { id: 'fieldset-examples', label: 'UI examples' },
  ]);
  readonly model = signal({ name: 'Workspace', updates: true });
  readonly fields = form(this.model);
  readonly locked = signal(false);
}
