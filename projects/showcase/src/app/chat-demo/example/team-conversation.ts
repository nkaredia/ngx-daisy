import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import {
  DsyChat,
  DsyChatBubble,
  DsyChatFooter,
  DsyChatHeader,
  DsyChatImage,
} from '@ngx-daisy/cdk/chat';

@Component({
  selector: 'demo-team-conversation',
  imports: [DsyChat, DsyChatBubble, DsyChatFooter, DsyChatHeader, DsyChatImage],
  template: `
    <ol class="m-0 list-none space-y-2 p-0" role="list" aria-label="Team conversation">
      <li dsyChat position="start">
        <div dsyChatImage aria-hidden="true">
          <div class="grid size-16 place-items-center rounded-full bg-base-300 text-[1.2rem]">
            AM
          </div>
        </div>
        <div dsyChatHeader>Alex <time datetime="09:15">09:15</time></div>
        <div dsyChatBubble>Ready to share the new component collection?</div>
      </li>
      <li dsyChat position="end">
        <div dsyChatHeader>You <time datetime="09:16">09:16</time></div>
        <div dsyChatBubble color="primary">Yes! Keyboard and touch controls are ready.</div>
        <div dsyChatFooter>Seen</div>
      </li>
      <li dsyChat position="end">
        <div dsyChatHeader>You <time datetime="09:17">09:17</time></div>
        <div dsyChatBubble color="primary">I’ll add the screenshots this afternoon.</div>
        <div dsyChatFooter>Delivered</div>
      </li>
    </ol>
  `,
  host: { class: 'block w-full min-w-0 max-w-sm' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TeamConversation {}
