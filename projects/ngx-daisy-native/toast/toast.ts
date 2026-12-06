import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  untracked,
} from '@angular/core';
import { isIOS, type EventData, type View } from '@nativescript/core';
import { DsyAlert } from '@ngx-daisy/native/alert';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyButtonIcon } from '@ngx-daisy/native/control-icon';
import { bindNativePresence } from '@ngx-daisy/native/motion';
import { X } from 'lucide';
import { DsyToastService, type DsyToastMessage } from './toast.service';

@Component({
  selector: 'StackLayout[dsyNativeToastRow]',
  standalone: true,
  imports: [DsyAlert, DsyButton, DsyButtonIcon],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout
      dsyAlert
      [dsyColor]="message().color ?? 'info'"
      announcement="off"
      [class]="messageClass()"
    >
      <GridLayout columns="*, auto">
        <Label
          [text]="visibleText()"
          textWrap="true"
          verticalAlignment="middle"
          [accessible]="true"
          [accessibilityLiveRegion]="liveRegion()"
          (accessibilityFocus)="pause('message-focus')"
          (accessibilityBlur)="resume('message-focus')"
        ></Label>
        <Button
          col="1"
          dsyButton
          text=""
          [dsyControlIcon]="closeIcon"
          shape="circle"
          [dsyColor]="message().color ?? 'info'"
          class="dsy-native-toast-dismiss"
          [class]="dismissButtonClass()"
          [accessibilityLabel]="dismissLabel() + ': ' + message().text"
          [disabled]="!active()"
          (pressed)="service.dismiss(message().id)"
          (accessibilityFocus)="pause('dismiss-focus')"
          (accessibilityBlur)="resume('dismiss-focus')"
        ></Button>
      </GridLayout>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-toast-row',
    '[attr.visibility]': 'retained() ? "visible" : "collapse"',
    '[attr.isUserInteractionEnabled]': 'active()',
    '[attr.accessibilityHidden]': '!active()',
    '(loaded)': 'loaded.set(true)',
    '(unloaded)': 'unload()',
    '(touch)': 'handleTouch($event)',
  },
})
class DsyToastRow {
  readonly message = input.required<DsyToastMessage>();
  readonly active = input.required<boolean>();
  readonly messageClass = input('');
  readonly dismissLabel = input('Dismiss');
  readonly dismissButtonClass = input('');
  readonly exited = output<number>();

  protected readonly service = inject(DsyToastService);
  protected readonly closeIcon = X;
  protected readonly loaded = signal(false);
  protected readonly retained = bindNativePresence(() => this.active());
  private readonly view = inject<ElementRef<View>>(ElementRef).nativeElement;
  private announced = false;

  private readonly announcement = computed(() => {
    const preference = this.service.accessibility().announcements;
    const announcement = this.message().announcement ?? 'polite';
    if (preference === 'off' || announcement === 'off') return 'off';
    return preference === 'polite' ? 'polite' : announcement;
  });
  // Android's live region needs the initial text change after the native label is attached.
  protected readonly visibleText = computed(() =>
    isIOS || this.loaded() ? this.message().text : '',
  );
  protected readonly liveRegion = computed(() => {
    const announcement = this.announcement();
    return isIOS || announcement === 'off' || !this.active() ? 'none' : announcement;
  });

  constructor() {
    effect(() => {
      if (!this.active() && !this.retained()) this.exited.emit(this.message().id);
    });
    effect(() => {
      const announcement = this.announcement();
      if (!isIOS || this.announced || !this.loaded() || !this.active() || !this.view.isLoaded)
        return;
      this.announced = true;
      if (announcement === 'off') return;
      for (let ancestor: View['parent'] = this.view; ancestor; ancestor = ancestor.parent) {
        if ('accessibilityHidden' in ancestor && ancestor.accessibilityHidden) return;
      }
      this.view.accessibilityAnnouncement(this.message().text);
    });
    inject(DestroyRef).onDestroy(() => this.unload());
  }

  protected pause(reason: string): void {
    if (this.active()) this.service.pause(this.message().id, reason);
  }

  protected resume(reason: string): void {
    this.service.resume(this.message().id, reason);
  }

  protected handleTouch(event: unknown): void {
    const { action } = event as EventData & { action?: string };
    if (action === 'down') this.pause('touch');
    else if (action === 'up' || action === 'cancel') this.resume('touch');
  }

  protected unload(): void {
    this.loaded.set(false);
    this.resume('touch');
    this.resume('message-focus');
    this.resume('dismiss-focus');
  }
}

/** Stack notifications in a native GridLayout overlay slot or another bounded cell. */
@Component({
  selector: 'StackLayout[dsyToast]',
  standalone: true,
  imports: [DsyToastRow],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <ScrollView [maxHeight]="maxHeight()" [class]="toastClass()">
      <StackLayout class="dsy-native-toast-stack">
        @for (message of rows(); track message.id) {
          <StackLayout
            dsyNativeToastRow
            [message]="message"
            [active]="activeIds().has(message.id)"
            [messageClass]="messageClass()"
            [dismissLabel]="dismissLabel()"
            [dismissButtonClass]="dismissButtonClass()"
            (exited)="forget($event)"
          ></StackLayout>
        }
      </StackLayout>
    </ScrollView>
  `,
  styleUrl: './toast.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-toast',
    '[attr.horizontalAlignment]': 'horizontal()',
    '[attr.verticalAlignment]': 'vertical()',
    '[attr.visibility]': 'rows().length ? "visible" : "collapse"',
    '[isPassThroughParentEnabled]': 'true',
  },
})
export class DsyToast {
  readonly horizontal = input<'start' | 'center' | 'end'>('end');
  readonly vertical = input<'top' | 'middle' | 'bottom'>('bottom');
  readonly maxHeight = input(300, { transform: numberAttribute });
  readonly toastClass = input('');
  readonly messageClass = input('');
  readonly dismissLabel = input('Dismiss');
  readonly dismissButtonClass = input('');

  readonly service = inject(DsyToastService);
  protected readonly activeIds = computed(
    () => new Set(this.service.messages().map(({ id }) => id)),
  );
  protected readonly rows = signal<readonly DsyToastMessage[]>([]);

  constructor() {
    effect(() => {
      const known = new Set(untracked(this.rows).map(({ id }) => id));
      const incoming = this.service.messages().filter(({ id }) => !known.has(id));
      if (incoming.length) this.rows.update((items) => [...items, ...incoming]);
    });
  }

  protected forget(id: number): void {
    if (!this.activeIds().has(id))
      this.rows.update((items) => items.filter((item) => item.id !== id));
  }
}
