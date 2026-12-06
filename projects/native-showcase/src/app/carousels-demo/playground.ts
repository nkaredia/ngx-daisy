import { DsyCarousel, DsyCarouselItem } from '@ngx-daisy/native/carousel';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeCarouselPreview } from './example/example';
import { NativeWorkspaceCarouselExample } from './example/workspace-carousel';

export const playground: NativePlaygroundConfig = {
  components: [
    { class: DsyCarousel /** Generate props during build */ },
    { class: DsyCarouselItem /** Generate props during build */ },
  ],
  previews: [NativeCarouselPreview],
  inlinePreviews: [
    {
      title: 'Workspace cards without controls',
      component: NativeWorkspaceCarouselExample,
    },
  ],
};
