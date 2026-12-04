import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './input-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyFormField, DsyHint, DsyPrefix } from '@ngx-daisy/cdk/form-field';
import { DsyInput, DsyInputWrapper } from '@ngx-daisy/cdk/input';
@Component({
  providers: providePlayground(playground),
  selector: 'demo-input-demo',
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
    DsyPrefix,
    DsyButton,
    DsyInput,
    DsyInputWrapper,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './input-demo.html',
  styleUrl: './input-demo.scss',
})
export class InputDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly documentationSections = componentDocumentationSections(documentation.id);
  protected readonly maskDescriptions: Readonly<Record<string, string>> = {
    'Input masks':
      'Try all 15 presets and a custom pattern. Type or paste a sample to see the value stored by the form.',
    'Custom formatters':
      'Choose a pattern from the typed code or define which drafts a multiline field accepts.',
    'Raw and typed form values':
      'Edit the fields or load example model values to see how Angular Forms stores each format and writes it back.',
    'Locale-aware number masks':
      'Try Indian digit grouping, German currency formatting, and US percentage formatting. Each formatter has its own import.',
    'Hexadecimal masks':
      'Try raw or formatted values. The asset tag shows a custom hexadecimal token and an optional suffix.',
    'Variable-length masks':
      'Type or paste an IPv4 address or UK postcode. The form shows how the value is formatted and checks the completed format.',
    'Country-aware masks':
      'Choose a country to try its national phone and postal formats. Start a phone number with + to use its international calling code.',
    'IBAN and card number masks':
      'Use the example values below to try IBAN country formats and card brand spacing.',
  };
  readonly model = signal({ value: '' });
  readonly fields = form(this.model);
  readonly reactive = new FormControl('', { nonNullable: true });
  readonly disabled = signal(false);
}
