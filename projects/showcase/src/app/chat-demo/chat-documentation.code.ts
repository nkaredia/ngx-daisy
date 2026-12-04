import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'chat',
  entryPoint: '@ngx-daisy/cdk/chat',
  summary: 'Keep the sender, message, timestamp, and delivery state together.',
  usage: [
    'Use start for incoming messages and end for outgoing messages. Keep the messages in chronological order in the template so the reading order follows the conversation.',
    'Show the sender’s name and add a timestamp when timing matters. Use the footer for a delivery state such as Delivered or Seen when the app has that information.',
  ],
  angular: [
    'Render the app’s ordered messages with @for and track each message by its ID. Bind position from the current participant and put the machine-readable timestamp in the time element’s datetime attribute. Format visible timestamps for the reader’s locale.',
  ],
  styling: [
    'Bubble colors follow the active daisyUI theme. Use the default bubble for ordinary messages or set color when you need more emphasis.',
    'Keep the surrounding conversation fluid and let long links or text wrap. Put app layout utilities on the conversation container and match the library prefix provider to the CSS prefix configuration.',
  ],
  accessibility: [
    'Keep sender names and delivery states in visible text. Treat an avatar as decorative when its information repeats the sender’s name.',
    'For live chat, choose an app-owned announcement policy that reads newly appended messages instead of repeating the whole history.',
  ],
  apiNotes: [
    {
      name: 'DsyChatHeader and DsyChatFooter',
      description:
        'Project the sender and timestamp in the header. Project optional delivery text in the footer.',
    },
    {
      name: 'DsyChatImage',
      description: 'Projects a sender photo, initials, or another avatar beside the bubble.',
    },
  ],
  files: [
    {
      path: 'chat-example.ts',
      language: 'typescript',
      content:
        "import { Component } from '@angular/core';\nimport {\n  DsyChat,\n  DsyChatHeader,\n  DsyChatBubble,\n  DsyChatFooter,\n} from '@ngx-daisy/cdk/chat';\n\n@Component({\n  selector: 'app-chat-example',\n  imports: [DsyChat, DsyChatHeader, DsyChatBubble, DsyChatFooter],\n  template: `\n    <dsy-chat position=\"start\"\n      ><dsy-chat-header>Alex <time>12:45</time></dsy-chat-header\n      ><dsy-chat-bubble>Ready to review?</dsy-chat-bubble\n      ><dsy-chat-footer>Delivered</dsy-chat-footer></dsy-chat\n    >\n  `,\n})\nexport class ChatUsageExample {}\n",
    },
  ],
} satisfies ComponentDocumentationContent;
