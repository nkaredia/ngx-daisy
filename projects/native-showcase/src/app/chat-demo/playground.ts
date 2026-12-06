import { DsyChat, DsyChatBubble } from '@ngx-daisy/native/chat';
import { NativeChatPreview } from './example/example';
import { NativeArrivalChatExample } from './example/arrival-update';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  components: [
    { class: DsyChat /** Generate props during build */ },
    { class: DsyChatBubble /** Generate props during build */ },
  ],
  previews: [NativeChatPreview],
  inlinePreviews: [{ title: 'Delivery update', component: NativeArrivalChatExample }],
};
