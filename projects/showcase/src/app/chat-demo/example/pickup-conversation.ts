import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyChat, DsyChatBubble, DsyChatFooter, DsyChatHeader } from '@ngx-daisy/cdk/chat';

@Component({
  selector: 'demo-pickup-conversation',
  imports: [DsyChat, DsyChatBubble, DsyChatFooter, DsyChatHeader],
  template: `
    <ol class="m-0 list-none space-y-2 p-0" role="list" aria-label="Pickup conversation">
      <li dsyChat position="start">
        <div dsyChatHeader>Riley <time datetime="09:15">09:15</time></div>
        <div dsyChatBubble>Your order is ready at the front desk.</div>
      </li>
      <li dsyChat position="end">
        <div dsyChatHeader>You <time datetime="09:16">09:16</time></div>
        <div dsyChatBubble color="primary">Thanks! I’ll stop by at noon.</div>
        <div dsyChatFooter>Seen</div>
      </li>
    </ol>
  `,
  host: { class: 'block w-full min-w-0 max-w-sm' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class PickupConversation {}
