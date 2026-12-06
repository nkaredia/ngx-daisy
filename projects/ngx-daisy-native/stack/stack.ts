import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
  computed,
  contentChildren,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import type { GridLayout } from '@nativescript/core';

export type DsyStackPosition = 'top' | 'bottom' | 'start' | 'end';

const visibleItemCount = 3;

/** Layers up to three projected views inside the same native grid cell. */
@Component({
  selector: 'GridLayout[dsyStack]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: '<ng-content />',
  host: { class: 'dsy-native-stack' },
})
export class DsyStack {
  readonly position = input<DsyStackPosition>('bottom');
  readonly offset = input(8, { transform: numberAttribute });
  readonly items = contentChildren(DsyStackItem, { descendants: false });
  private readonly host = inject<ElementRef<GridLayout>>(ElementRef).nativeElement;

  readonly itemOffset = computed(() => {
    const offset = this.offset();
    return Number.isFinite(offset) ? Math.max(0, offset) : 8;
  });
  readonly rearCount = computed(() =>
    Math.max(0, Math.min(this.items().length, visibleItemCount) - 1),
  );
  readonly edge = computed(() => {
    const position = this.position();
    if (position === 'start') return this.host.direction === 'rtl' ? 'right' : 'left';
    if (position === 'end') return this.host.direction === 'rtl' ? 'left' : 'right';
    return position;
  });
}

/** Put this marker on a direct projected view. Only the front view receives interaction. */
@Directive({
  selector: '[dsyStackItem]',
  standalone: true,
  host: {
    class: 'dsy-native-stack-item',
    '[attr.margin]': 'margin()',
    '[attr.opacity]': 'opacity()',
    '[attr.zIndex]': 'zIndex()',
    '[attr.visibility]': 'hidden() ? "collapse" : "visible"',
    '[attr.accessibilityHidden]': 'rear()',
    '[attr.isUserInteractionEnabled]': '!rear()',
  },
})
export class DsyStackItem {
  private readonly stack = inject(DsyStack, { optional: true, skipSelf: true });
  private readonly index = computed(() => this.stack?.items().indexOf(this) ?? -1);
  protected readonly rear = computed(() => this.index() > 0);
  protected readonly hidden = computed(() => this.index() >= visibleItemCount);
  protected readonly opacity = computed(
    () => [1, 0.75, 0.5][Math.max(0, Math.min(this.index(), 2))],
  );
  protected readonly zIndex = computed(() =>
    this.index() >= 0 ? Math.max(0, visibleItemCount - this.index()) : 0,
  );
  protected readonly margin = computed(() => {
    const stack = this.stack;
    const index = this.index();
    if (!stack || index < 0 || this.hidden()) return undefined;
    const step = stack.itemOffset();
    const offset = index * step;
    const remainder = stack.rearCount() * step - offset;
    switch (stack.edge()) {
      case 'top':
        return `${remainder} 0 ${offset} 0`;
      case 'bottom':
        return `${offset} 0 ${remainder} 0`;
      case 'left':
        return `0 ${offset} 0 ${remainder}`;
      case 'right':
        return `0 ${remainder} 0 ${offset}`;
    }
  });
}
