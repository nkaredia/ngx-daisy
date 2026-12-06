import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  NO_ERRORS_SCHEMA,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  contentChildren,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Screen, type Button, type GridLayout } from '@nativescript/core';
import { ChevronDown } from 'lucide';
import type { DsyButtonSize } from '@ngx-daisy/core/button';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyButtonIcon } from '@ngx-daisy/native/control-icon';
import { DsyPopoverService, type DsyPopoverRef } from '@ngx-daisy/native/popover';
import { DsyTheme } from '@ngx-daisy/native/theme';

export type DsyMegamenuWidth = 'auto' | 'wide' | 'full';

@Directive({ selector: 'ng-template[dsyMegamenuItem]', standalone: true })
export class DsyMegamenuItem {
  readonly label = input.required<string>({ alias: 'dsyMegamenuItem' });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

@Directive({
  selector: 'Button[dsyMegamenuTrigger]',
  standalone: true,
  host: {
    '(loaded)': 'loaded.set(true)',
    '(unloaded)': 'loaded.set(false)',
  },
})
class DsyMegamenuTrigger {
  readonly element = inject<ElementRef<Button>>(ElementRef);
  readonly loaded = signal(false);
}

@Component({
  selector: 'GridLayout[dsyMegamenu]',
  standalone: true,
  imports: [DsyButton, DsyButtonIcon, DsyMegamenuTrigger],
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-megamenu', '[accessibilityLabel]': 'label()' },
  templateUrl: './megamenu.html',
  styleUrl: './megamenu.scss',
  exportAs: 'dsyMegamenu',
})
export class DsyMegamenu {
  readonly label = input('Main menu');
  readonly size = input<DsyButtonSize>('md');
  readonly panelWidth = input<DsyMegamenuWidth>('wide');
  readonly vertical = input(false, { transform: booleanAttribute });
  readonly buttonClass = input('');
  readonly panelClass = input('');
  readonly activeIndex = model<number | null>(null);
  protected readonly items = contentChildren(DsyMegamenuItem);
  protected readonly chevron = ChevronDown;
  private readonly triggers = viewChildren(DsyMegamenuTrigger);
  private readonly host = inject<ElementRef<GridLayout>>(ElementRef);
  private readonly scope = inject(DsyTheme, { optional: true });
  private readonly injector = inject(Injector);
  private readonly popovers = inject(DsyPopoverService);
  private readonly destroy = inject(DestroyRef);
  private presentation?: {
    item: DsyMegamenuItem;
    anchor: Button;
    ref: DsyPopoverRef;
  };

  constructor() {
    effect(() => {
      const index = this.activeIndex();
      const items = this.items();
      const item = index === null ? undefined : items[index];
      const candidate = index === null ? undefined : this.triggers()[index];
      const anchor = candidate?.loaded() ? candidate.element.nativeElement : undefined;
      const disabled = item?.disabled();
      untracked(() => {
        const previous = this.presentation;
        if (previous && !items.includes(previous.item)) {
          this.presentation = undefined;
          previous.ref.close('owner');
          this.activeIndex.set(null);
          return;
        }
        if (previous && (previous.item !== item || previous.anchor !== anchor || disabled)) {
          this.presentation = undefined;
          if (anchor && item && !disabled) previous.ref.close('superseded');
          else previous.ref.close(index === null ? 'dismiss' : 'owner');
        }
        if (item && anchor && !disabled && !this.presentation) this.present(item, anchor);
        if (disabled || (!item && index !== null && items.length)) {
          this.activeIndex.set(null);
        }
      });
    });
    this.destroy.onDestroy(() => this.presentation?.ref.close('owner'));
  }

  close(): void {
    const current = this.presentation;
    this.presentation = undefined;
    this.activeIndex.set(null);
    current?.ref.close();
  }

  protected toggle(index: number): void {
    if (!this.items()[index] || this.items()[index].disabled()) return;
    if (this.activeIndex() === index) this.close();
    else this.activeIndex.set(index);
  }

  private present(item: DsyMegamenuItem, anchor: Button): void {
    const width = this.panelWidth();
    const desiredWidth =
      width === 'full'
        ? Screen.mainScreen.widthDIPs - 16
        : width === 'wide'
          ? Math.max(280, this.host.nativeElement.getActualSize().width)
          : undefined;
    const ref = this.popovers.open(anchor, item.template, {
      presentation: 'native',
      label: item.label(),
      width: desiredWidth,
      maxHeight: 420,
      panelClass: this.panelClass(),
      injector: this.injector,
      theme: this.scope?.theme,
    });
    this.presentation = { item, anchor, ref };
    ref.closed.pipe(takeUntilDestroyed(this.destroy)).subscribe(() => {
      if (this.presentation?.ref !== ref) return;
      this.presentation = undefined;
      this.activeIndex.set(null);
    });
  }
}
