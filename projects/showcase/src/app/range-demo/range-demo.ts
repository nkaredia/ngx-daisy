import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './range-documentation.code';
import { playground } from './playground';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, max, min } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyRange } from '@ngx-daisy/cdk/range';
@Component({
  providers: providePlayground(playground),
  selector: 'demo-range-demo',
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
    DsyRange,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './range-demo.html',
  styleUrl: './range-demo.scss',
})
export class RangeDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'range-overview', label: 'Overview' },
    { id: 'range-start', label: 'Get started' },
    { id: 'range-playground', label: 'Playground' },
    { id: 'range-examples', label: 'Examples' },
  ]);
  readonly model = signal({ value: 35 });
  readonly fields = form(this.model, (s) => {
    min(s.value, 0);
    max(s.value, 100);
  });
  readonly reactive = new FormControl(35, { nonNullable: true });
  readonly disabled = signal(false);
}
