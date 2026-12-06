import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  contentChild,
  inject,
  input,
  signal,
} from '@angular/core';
import type { GridLayout } from '@nativescript/core';
import type { DsyButtonColor } from '@ngx-daisy/core/button';

export type DsyChatPosition = 'start' | 'end';

@Directive({ selector: '[dsyChatImage]', standalone: true })
export class DsyChatImage {}
@Directive({ selector: '[dsyChatHeader]', standalone: true })
export class DsyChatHeader {}
@Directive({ selector: '[dsyChatFooter]', standalone: true })
export class DsyChatFooter {}
@Directive({ selector: '[dsyChatActions]', standalone: true })
export class DsyChatActions {}

/** Places a native message and its optional metadata in one direction-aware grid. */
@Component({
  selector: 'GridLayout[dsyChat]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-chat',
    rows: 'auto, auto, auto, auto',
    '[columns]': 'onLeft() ? "auto, 5*, *" : "*, 5*, auto"',
    '[class.dsy-native-chat-left]': 'onLeft()',
    '[class.dsy-native-chat-right]': '!onLeft()',
    '(loaded)': 'refreshDirection()',
    '(layoutChanged)': 'refreshDirection()',
  },
})
export class DsyChat {
  readonly position = input<DsyChatPosition>('start');
  readonly imageClass = input('');
  readonly headerClass = input('');
  readonly footerClass = input('');
  readonly actionsClass = input('');

  private readonly host = inject<ElementRef<GridLayout>>(ElementRef).nativeElement;
  private readonly rtl = signal(this.host.direction === 'rtl');
  protected readonly image = contentChild(DsyChatImage, { descendants: false });
  protected readonly header = contentChild(DsyChatHeader, { descendants: false });
  protected readonly footer = contentChild(DsyChatFooter, { descendants: false });
  protected readonly actions = contentChild(DsyChatActions, { descendants: false });
  protected readonly onLeft = computed(() => (this.position() === 'start') !== this.rtl());
  protected readonly alignment = computed(() => (this.onLeft() ? 'left' : 'right'));

  protected refreshDirection(): void {
    this.rtl.set(this.host.direction === 'rtl');
  }
}

/** A themed surface for projected text, attachments, and native message content. */
@Component({
  selector: 'StackLayout[dsyChatBubble]',
  standalone: true,
  template: '<ng-content />',
  styleUrl: './chat-bubble.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-chat-bubble', '[class]': 'colorClass()' },
})
export class DsyChatBubble {
  readonly color = input<DsyButtonColor>(undefined, { alias: 'dsyColor' });
  protected readonly colorClass = computed(() =>
    this.color() ? `dsy-native-chat-bubble-${this.color()}` : '',
  );
}
