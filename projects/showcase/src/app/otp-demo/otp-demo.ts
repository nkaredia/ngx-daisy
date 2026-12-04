import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './otp-documentation.code';
import { playground } from './playground';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyOtp } from '@ngx-daisy/cdk/otp';
@Component({
  providers: providePlayground(playground),
  selector: 'demo-otp-demo',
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
    DsyOtp,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './otp-demo.html',
  styleUrl: './otp-demo.scss',
})
export class OtpDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'otp-overview', label: 'Overview' },
    { id: 'otp-start', label: 'Get started' },
    { id: 'otp-playground', label: 'Playground' },
    { id: 'otp-examples', label: 'Examples' },
  ]);
  readonly model = signal<{ value: string | null }>({ value: '' });
  readonly fields = form(this.model);
  readonly reactive = new FormControl<string | null>('');
  readonly complete = signal(false);
}
