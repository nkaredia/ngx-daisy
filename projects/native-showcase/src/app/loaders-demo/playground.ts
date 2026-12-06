import { DsyLoader } from '@ngx-daisy/native/loader';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeLoadersPreview } from './example/example';
import { NativeLoaderProgressExample, NativeLoaderSectionExample } from './example/variations';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ color: 'primary', showLabel: true, label: 'Syncing your workspace' }],
  components: [{ class: DsyLoader /** Generate props during build */ }],
  inlinePreviews: [
    { title: 'Track upload progress', component: NativeLoaderProgressExample },
    { title: 'Refresh one section', component: NativeLoaderSectionExample },
  ],
  previews: [NativeLoadersPreview],
};
