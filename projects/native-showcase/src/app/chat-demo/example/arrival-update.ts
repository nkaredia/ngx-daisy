import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyChat, DsyChatBubble, DsyChatFooter, DsyChatHeader } from '@ngx-daisy/native/chat';

@Component({
  selector: 'app-arrival-chat-example',
  standalone: true,
  imports: [DsyChat, DsyChatBubble, DsyChatFooter, DsyChatHeader],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyChat position="start">
      <Label dsyChatHeader text="Courier · 10:24 am"></Label>
      <StackLayout dsyChatBubble dsyColor="info">
        <Label text="I’ll arrive in about ten minutes." textWrap="true"></Label>
      </StackLayout>
      <Label dsyChatFooter text="Delivery update"></Label>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeArrivalChatExample {}
