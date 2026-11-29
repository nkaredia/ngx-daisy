import { MENU_COMPONENT, Menu } from '@angular/aria/menu';
import { DestroyRef, Directive, ElementRef, Injector, Renderer2, inject } from '@angular/core';

/** The menu context travels with the portal while other providers resolve at declaration. */
@Directive({
  selector: '[dsyDropdownMenu]',
  exportAs: 'dsyDropdownMenu',
  hostDirectives: [{ directive: Menu, inputs: ['id', 'softDisabled'], outputs: ['itemSelected'] }],
  host: { '[attr.tabindex]': '-1' },
})
export class DsyDropdownMenu {
  readonly injector = Injector.create({
    providers: [{ provide: MENU_COMPONENT, useValue: inject(Menu, { self: true }) }],
  });

  constructor() {
    const panel = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const unlisten = inject(Renderer2).listen(
      panel,
      'keydown',
      (event: KeyboardEvent) => {
        if (
          event.key !== 'Enter' ||
          event.isComposing ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey
        )
          return;

        const item = (event.target as Element | null)?.closest<HTMLElement>(
          'button[ngMenuItem], a[ngMenuItem]',
        );
        if (
          !item ||
          item.hasAttribute('dsyDropdownItem') ||
          item.closest('[role="menu"]') !== panel
        )
          return;

        // Aria submits a value on Enter. Route native items through click so their app handlers
        // and default button/anchor activation run once; Aria receives the resulting click.
        const activate = !event.defaultPrevented && !event.repeat;
        event.preventDefault();
        event.stopPropagation();
        if (activate && !item.matches(':disabled, [aria-disabled="true"]')) item.click();
      },
      { capture: true },
    );
    inject(DestroyRef).onDestroy(unlisten);
  }
}
