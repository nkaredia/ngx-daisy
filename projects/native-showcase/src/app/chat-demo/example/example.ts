import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import { DsyAvatar } from '@ngx-daisy/native/avatar';
import { DsyButton } from '@ngx-daisy/native/button';
import {
  DsyChat,
  DsyChatActions,
  DsyChatBubble,
  DsyChatFooter,
  DsyChatHeader,
  DsyChatImage,
} from '@ngx-daisy/native/chat';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-chat-preview',
  standalone: true,
  imports: [
    DsyAvatar,
    DsyButton,
    DsyChat,
    DsyChatActions,
    DsyChatBubble,
    DsyChatFooter,
    DsyChatHeader,
    DsyChatImage,
  ],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  styleUrl: './example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeChatPreview {
  readonly values = input<PlaygroundValues>([]);
  readonly reviewed = signal(false);

  protected setting(index: number, property: string, fallback?: any): any {
    const values = this.values()[index];
    return values && Object.hasOwn(values, property) ? values[property] : fallback;
  }
}
