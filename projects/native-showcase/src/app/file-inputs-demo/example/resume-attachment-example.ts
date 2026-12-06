import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { DsyFileInput, type DsyNativeFile } from '@ngx-daisy/native/file-input';
import { DsyFormField } from '@ngx-daisy/native/form-field';

@Component({
  selector: 'app-resume-attachment-example',
  standalone: true,
  imports: [DsyFileInput, DsyFormField, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyFormField label="Résumé" hint="Choose a single PDF from your files.">
      <StackLayout
        dsyFileInput
        accept="application/pdf"
        [formField]="application.resume"
      ></StackLayout>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeResumeAttachmentExample {
  readonly application = form(
    signal<{ resume: readonly DsyNativeFile[] | null }>({ resume: null }),
  );
}
