import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './radio-documentation.code';
import { playground } from './playground';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyRadioButton, DsyRadioGroup } from '@ngx-daisy/cdk/radio';
@Component({
  providers: providePlayground(playground),
  selector: 'demo-radio-demo',
  standalone: true,
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    Playground,
    InlinePreviewShell,
    FormField,
    ReactiveFormsModule,

    DsyFormField,
    DsyHint,

    DsyButton,
    DsyRadioGroup,
    DsyRadioButton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './radio-demo.html',
  styleUrl: './radio-demo.scss',
})
export class RadioDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'radio-overview', label: 'Overview' },
    { id: 'radio-start', label: 'Get started' },
    { id: 'radio-playground', label: 'Playground' },
    { id: 'radio-examples', label: 'Examples' },
  ]);
  readonly model = signal({ value: 'email' });
  readonly fields = form(this.model);
  readonly reactive = new FormControl<string | null>('sms');
}
