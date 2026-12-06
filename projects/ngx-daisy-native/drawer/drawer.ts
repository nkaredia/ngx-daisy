import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import { Application, type EventData, type View } from '@nativescript/core';
import { DsyMotionPresence } from '@ngx-daisy/native/motion';
import { DsyPopoverService } from '@ngx-daisy/native/popover';

export type DsyDrawerMode = 'over' | 'side';
export type DsyDrawerPosition = 'start' | 'end';
export interface DsyDrawerCloseOptions {
  readonly restoreFocus?: boolean;
}

interface ModalAccessibilityView {
  accessibilityViewIsModal: boolean;
}

/** Native inline sidebar or temporary drawer with separate panel and backdrop motion. */
@Component({
  selector: 'GridLayout[dsyDrawer]',
  standalone: true,
  imports: [DsyMotionPresence],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './drawer.html',
  styleUrl: './drawer.scss',
  exportAs: 'dsyDrawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[columns]': 'columns()',
    '(layoutChanged)': 'measure($event)',
  },
})
export class DsyDrawer {
  readonly opened = model(false);
  readonly mode = input<DsyDrawerMode>('over');
  readonly position = input<DsyDrawerPosition>('start');
  /** Panel width in density-independent units. */
  readonly panelWidth = input(288, { transform: numberAttribute });
  readonly direction = input<'ltr' | 'rtl'>('ltr');
  readonly disableClose = input(false, { transform: booleanAttribute });
  readonly label = input('Navigation');
  readonly panelClass = input('');
  readonly backdropClass = input('');
  private readonly availableWidth = signal(0);
  private readonly panel = viewChild<ElementRef<View>>('panel');
  private readonly popovers = inject(DsyPopoverService);
  private readonly destroy = inject(DestroyRef);
  private opener?: View;
  private restoreTimer?: ReturnType<typeof setTimeout>;

  protected readonly over = computed(() => this.mode() === 'over');
  protected readonly overlayOpen = computed(() => this.opened() && this.over());
  protected readonly left = computed(
    () => (this.position() === 'start') === (this.direction() === 'ltr'),
  );
  protected readonly width = computed(() => {
    const requested = Number.isFinite(this.panelWidth()) ? Math.max(1, this.panelWidth()) : 288;
    const available = this.availableWidth();
    const gap = this.over() ? 44 : 0;
    return available ? Math.max(1, Math.min(requested, available - gap)) : requested;
  });
  protected readonly columns = computed(() => {
    const side = !this.over() && this.opened() ? this.width() : 0;
    return this.left() ? `${side}, *` : `*, ${side}`;
  });

  constructor() {
    effect(() => this.syncPanelAccessibility(this.overlayOpen()));
    const back = (event: { cancel?: boolean }) => {
      if (event.cancel || !this.overlayOpen()) return;
      event.cancel = true;
      if (!this.popovers.closeActive() && !this.disableClose()) this.close();
    };
    Application.android?.on('activityBackPressed', back);
    this.destroy.onDestroy(() => {
      clearTimeout(this.restoreTimer);
      Application.android?.off('activityBackPressed', back);
    });
  }

  open(opener?: View): void {
    if (this.opened()) return;
    clearTimeout(this.restoreTimer);
    this.opener = opener;
    this.opened.set(true);
  }

  close(options: DsyDrawerCloseOptions = {}): void {
    if (!this.opened()) return;
    const opener = this.opener;
    this.opener = undefined;
    this.opened.set(false);
    if (options.restoreFocus === false || !opener?.isLoaded) return;
    clearTimeout(this.restoreTimer);
    this.restoreTimer = setTimeout(() => {
      if (!this.opened() && opener.isLoaded) opener.focus();
    });
  }

  toggle(opener?: View): void {
    if (this.opened()) this.close();
    else this.open(opener);
  }

  protected measure(event: unknown): void {
    const view = (event as EventData).object as View;
    this.availableWidth.set(view.getActualSize().width);
  }

  protected dismissBackdrop(): void {
    if (this.overlayOpen() && !this.disableClose()) this.close();
  }

  protected syncPanelAccessibility(modal = this.overlayOpen()): void {
    const nativePanel = this.panel()?.nativeElement.ios as ModalAccessibilityView | undefined;
    if (nativePanel) nativePanel.accessibilityViewIsModal = modal;
  }
}
