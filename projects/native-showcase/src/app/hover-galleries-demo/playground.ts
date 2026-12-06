import { DsyHoverGallery } from '@ngx-daisy/native/hover-gallery';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeHoverGalleriesPreview } from './example/example';
import { NativeHoverGalleriesVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ label: 'Trail views' }],
  components: [{ class: DsyHoverGallery /** Generate props during build */ }],
  previews: [NativeHoverGalleriesPreview],
  inlinePreviews: [
    { title: 'Trail views with arrow controls', component: NativeHoverGalleriesVariations },
  ],
};
