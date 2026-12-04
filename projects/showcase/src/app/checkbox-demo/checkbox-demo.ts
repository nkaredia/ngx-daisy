import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './checkbox-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyCheckbox } from '@ngx-daisy/cdk/checkbox';
@Component({
  providers: providePlayground(playground),
  selector: 'demo-checkbox-demo',
  standalone: true,
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    FormField,
    ReactiveFormsModule,
    DsyButton,
    DsyCheckbox,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './checkbox-demo.html',
  styleUrl: './checkbox-demo.scss',
})
export class CheckboxDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'checkbox-overview', label: 'Overview' },
    { id: 'checkbox-start', label: 'Get started' },
    { id: 'checkbox-playground', label: 'Playground' },
    { id: 'checkbox-examples', label: 'UI examples' },
  ]);
  readonly model = signal({ value: false });
  readonly fields = form(this.model);
  readonly reactive = new FormControl(false, { nonNullable: true });
  readonly disabled = signal(false);
  readonly colors = [
    'neutral',
    'primary',
    'secondary',
    'accent',
    'info',
    'success',
    'warning',
    'error',
  ] as const;
}
