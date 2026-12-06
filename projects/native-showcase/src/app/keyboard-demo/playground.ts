import { DsyKbd, DsyKbdGroup } from '@ngx-daisy/native/kbd';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeKeyboardPreview } from './example/example';
import { NativeKeyboardVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ label: 'Command and K, open the command menu' }, { text: 'K' }],
  components: [
    { class: DsyKbdGroup /** Generate props during build */ },
    { class: DsyKbd /** Generate props during build */ },
  ],
  previews: [NativeKeyboardPreview],
  inlinePreviews: [{ title: 'Single keys and a chord', component: NativeKeyboardVariations }],
};
