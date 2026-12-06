import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  InjectionToken,
  Injector,
  NO_ERRORS_SCHEMA,
  Renderer2,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
  type Signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { Button } from '@nativescript/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyPopoverService, type DsyPopoverRef } from '@ngx-daisy/native/popover';
import { DsyTheme } from '@ngx-daisy/native/theme';

type TooltipColor =
  'inherit' | 'primary' | 'secondary' | 'accent' | 'info' | 'success' | 'warning' | 'error';
const tooltipColorClasses: Record<TooltipColor, string> = {
  inherit: '',
  primary: 'dsy-native-tooltip-primary',
  secondary: 'dsy-native-tooltip-secondary',
  accent: 'dsy-native-tooltip-accent',
  info: 'dsy-native-tooltip-info',
  success: 'dsy-native-tooltip-success',
  warning: 'dsy-native-tooltip-warning',
  error: 'dsy-native-tooltip-error',
};
const TOOLTIP_CONTENT = new InjectionToken<Signal<string>>('Native tooltip content');

@Component({
  selector: 'dsy-native-tooltip-text',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <Label
      [text]="text()"
      textWrap="true"
      [accessible]="true"
      class="dsy-native-tooltip-text"
    ></Label>
  `,
  styleUrl: './tooltip.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
class DsyTooltipText {
  protected readonly text = inject(TOOLTIP_CONTENT);
}

/** Attach to an explicit help button. Ordinary tap, keyboard and screen-reader activation toggle it. */
@Directive({
  selector: 'Button[dsyTooltip]',
  standalone: true,
  exportAs: 'dsyTooltip',
  providers: [{ provide: TOOLTIP_CONTENT, useFactory: () => inject(DsyTooltip).text }],
  host: { '(accessibilityPerformEscape)': 'hide()' },
})
export class DsyTooltip {
  readonly text = input('', { alias: 'dsyTooltip' });
  /** Suppresses the tooltip while leaving the host Button enabled for its own actions. */
  readonly disabled = input(false, { alias: 'tooltipDisabled', transform: booleanAttribute });
  readonly position = input<'top' | 'bottom'>('top');
  readonly align = input<'start' | 'end'>('end');
  readonly color = input<TooltipColor>('inherit', { alias: 'tooltipColor' });
  readonly panelWidth = input(240, { transform: numberAttribute });
  readonly tooltipClass = input('');
  readonly announce = input(true, { transform: booleanAttribute });

  private readonly anchor = inject<ElementRef<Button>>(ElementRef).nativeElement;
  private readonly button = inject(DsyButton, { optional: true });
  private readonly popovers = inject(DsyPopoverService);
  private readonly theme = inject(DsyTheme, { optional: true });
  private readonly destroy = inject(DestroyRef);
  private readonly visible = signal(false);
  private readonly panelClass = computed(() =>
    [tooltipColorClasses[this.color()], this.tooltipClass()].filter(Boolean).join(' '),
  );
  private readonly injector = inject(Injector);
  private ref?: DsyPopoverRef;
  readonly opened = this.visible.asReadonly();

  constructor() {
    if (this.button) {
      const pressed = this.button.pressed.subscribe(() => this.toggle());
      this.destroy.onDestroy(() => pressed.unsubscribe());
    } else {
      this.destroy.onDestroy(inject(Renderer2).listen(this.anchor, 'tap', () => this.toggle()));
    }
    effect(() => {
      if (this.disabled() || !this.text().trim()) this.hide();
    });
    this.destroy.onDestroy(() => {
      this.ref?.close('owner');
      this.ref = undefined;
    });
  }

  show(): void {
    if (
      this.ref ||
      this.disabled() ||
      !this.text().trim() ||
      !this.anchor.isLoaded ||
      this.anchor.isEnabled === false
    )
      return;
    const ref = this.popovers.open(this.anchor, DsyTooltipText, {
      interaction: 'nonmodal',
      placement: this.position(),
      align: this.align(),
      width: this.panelWidth(),
      maxHeight: 192,
      panelClass: this.panelClass(),
      injector: this.injector,
      theme: this.theme?.theme,
    });
    this.ref = ref;
    this.visible.set(true);
    ref.closed.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => {
      if (this.ref !== ref) return;
      this.ref = undefined;
      this.visible.set(false);
    });
    void ref.opened.then(
      () => {
        if (this.ref === ref && this.announce() && this.anchor.isLoaded) {
          this.anchor.accessibilityAnnouncement?.(this.text());
        }
      },
      () => undefined,
    );
  }

  hide(): void {
    const ref = this.ref;
    this.ref = undefined;
    this.visible.set(false);
    ref?.close();
  }

  toggle(): void {
    if (this.ref) this.hide();
    else this.show();
  }
}
