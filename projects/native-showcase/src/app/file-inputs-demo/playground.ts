import { DsyFileInput } from '@ngx-daisy/native/file-input';
import { NativeFileInputsPreview } from './example/example';
import { NativeResumeAttachmentExample } from './example/resume-attachment-example';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  initialValues: [
    {
      label: 'Receipts',
      accept: 'application/pdf,image/*',
      multiple: true,
    },
  ],
  components: [{ class: DsyFileInput /** Generate props during build */ }],
  previews: [NativeFileInputsPreview],
  inlinePreviews: [{ title: 'Attach a résumé', component: NativeResumeAttachmentExample }],
};
