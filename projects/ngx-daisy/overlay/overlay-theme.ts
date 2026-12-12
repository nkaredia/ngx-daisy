import { afterEveryRender, Directive, ElementRef, inject, input } from '@angular/core';
import { Platform } from '@angular/cdk/platform';
import { DSY_DAISYUI_CONFIG, injectDaisyUIClassName } from '@ngx-daisy/cdk/config';

/** Copies inherited styling onto a scope outside a portalled panel, so panel classes still win. */
@Directive({ selector: '[dsyOverlayTheme]', standalone: true })
export class DsyOverlayTheme {
  readonly source = input.required<HTMLElement>({ alias: 'dsyOverlayTheme' });
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly platform = inject(Platform);
  private readonly buttonClass = injectDaisyUIClassName()('btn');
  private readonly buttonVariables = `--${inject(DSY_DAISYUI_CONFIG).prefix ?? ''}btn-`;
  private previous = new Set<string>();
  constructor() {
    afterEveryRender(() => {
      if (!this.platform.isBrowser) return;
      const source = this.source();
      const style = getComputedStyle(source);
      // A primary trigger's button variables would recolor unrelated controls inside the portal.
      // Read those defaults from its surrounding scope, keeping theme tokens on the trigger.
      const surrounding =
        source.classList.contains(this.buttonClass) && source.parentElement
          ? getComputedStyle(source.parentElement)
          : null;
      const current = new Set<string>();
      for (const name of Array.from(style)) {
        if (!name.startsWith('--')) continue;
        const buttonProperty = surrounding && name.startsWith(this.buttonVariables);
        const value = (buttonProperty ? surrounding : style).getPropertyValue(name);
        if (buttonProperty && !value) continue;
        current.add(name);
        if (this.element.style.getPropertyValue(name) !== value)
          this.element.style.setProperty(name, value);
      }
      for (const name of this.previous)
        if (!current.has(name)) this.element.style.removeProperty(name);
      this.previous = current;
      for (const property of [
        'font-family',
        'font-size',
        'font-weight',
        'line-height',
        'color-scheme',
      ]) {
        const value = style.getPropertyValue(property);
        if (this.element.style.getPropertyValue(property) !== value)
          this.element.style.setProperty(property, value);
      }
      this.element.dir = style.direction;
    });
  }
}
