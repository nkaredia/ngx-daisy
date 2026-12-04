import { DsyChat, DsyChatBubble } from '@ngx-daisy/cdk/chat';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { ChatExample } from './example/chat-example';
import { PickupConversation } from './example/pickup-conversation';
import { TeamConversation } from './example/team-conversation';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview, PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyChat /** Generate props during build */ },
    { class: DsyChatBubble /** Generate props during build */ },
  ],
  previews: [ChatExample],
  inlinePreviews: [
    { title: 'Pickup conversation', component: PickupConversation, showTypescript: true },
    { title: 'Team conversation', component: TeamConversation, showTypescript: true },
  ],
};
