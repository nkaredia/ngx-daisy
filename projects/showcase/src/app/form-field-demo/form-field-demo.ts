import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './form-field-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyError, DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyValidator } from '@ngx-daisy/cdk/validator';
@Component({
  providers: providePlayground(playground),
  selector: 'demo-form-field-demo',
  standalone: true,
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    FormField,
    FormRoot,
    ReactiveFormsModule,

    DsyFormField,
    DsyHint,
    DsyError,

    DsyButton,
    DsyInput,
    DsyValidator,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './form-field-demo.html',
  styleUrl: './form-field-demo.scss',
})
export class FormFieldDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'form-field-overview', label: 'Overview' },
    { id: 'form-field-start', label: 'Get started' },
    { id: 'form-field-playground', label: 'Playground' },
    { id: 'form-field-examples', label: 'Form variants' },
  ]);
  readonly submitted = signal(false);
  readonly model = signal({ email: '' });
  readonly fields = form(
    this.model,
    (s) => {
      required(s.email, { message: 'Email is required' });
      email(s.email, { message: 'Enter a valid email' });
    },
    {
      submission: {
        action: async () => {
          this.submitted.set(true);
        },
      },
    },
  );
  readonly reactive = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
}
