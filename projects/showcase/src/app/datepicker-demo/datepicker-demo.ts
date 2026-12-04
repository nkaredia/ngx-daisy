import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyDateAdapter } from '@ngx-daisy/cdk/calendar';
import { DsyDatepicker } from '@ngx-daisy/cdk/datepicker';
import { DsyError, DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { documentation } from './datepicker-documentation.code';
import { playground } from './playground';

@Component({
  selector: 'demo-datepicker-demo',
  standalone: true,
  providers: providePlayground(playground),
  imports: [
    ComponentDocumentation,
    DocumentationHeader,
    DocumentationPage,
    InlinePreviewShell,
    Playground,
    FormField,
    FormRoot,
    DsyButton,
    DsyDatepicker,
    DsyError,
    DsyFormField,
    DsyHint,
  ],
  styleUrl: './datepicker-demo.scss',
  templateUrl: './datepicker-demo.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DatepickerDemo {
  protected readonly playground = playground;
  protected readonly documentation = documentation;
  protected readonly starter = playground.inlinePreviews[0];
  protected readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'datepicker-overview', label: 'Overview' },
    { id: 'datepicker-start', label: 'Get started' },
    { id: 'datepicker-playground', label: 'Playground' },
    { id: 'datepicker-examples', label: 'Single date example' },
  ]);
  protected readonly today = inject(DsyDateAdapter).today();
  protected readonly model = signal<{ appointment: string | null }>({ appointment: null });
  protected readonly savedDate = signal<string | null>(null);

  protected readonly fields = form(
    this.model,
    (path) => required(path.appointment, { message: 'Choose an appointment date.' }),
    {
      submission: {
        action: async () => this.savedDate.set(this.model().appointment),
      },
    },
  );
}
