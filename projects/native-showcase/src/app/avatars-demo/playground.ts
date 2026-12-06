import { DsyAvatar } from '@ngx-daisy/native/avatar';
import { NativeAvatarsPreview } from './example/example';
import { NativeTeamPresenceExample } from './example/team-presence';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  initialValues: [
    {
      label: 'ngx-daisy design team',
      status: 'online',
      size: 'lg',
      shape: 'rounded',
      color: 'primary',
    },
  ],
  components: [{ class: DsyAvatar /** Generate props during build */ }],
  previews: [NativeAvatarsPreview],
  inlinePreviews: [{ title: 'Review team presence', component: NativeTeamPresenceExample }],
};
