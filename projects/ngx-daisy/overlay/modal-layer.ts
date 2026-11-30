import { DOCUMENT, inject, Injectable, Injector, signal } from '@angular/core';
import { createBlockScrollStrategy } from '@angular/cdk/overlay';

/** Shares document-level modal state so nested modal surfaces cannot unlock each other. */
@Injectable({ providedIn: 'root' })
export class DsyModalLayer {
  private readonly document = inject(DOCUMENT);
  private readonly scroll = createBlockScrollStrategy(inject(Injector));
  private readonly layers = signal<{ host: HTMLElement; backdrop?: HTMLElement | null }[]>([]);
  private readonly previousInert = new Map<HTMLElement, string | null>();

  acquire(host: HTMLElement, backdrop?: HTMLElement | null): void {
    if (this.layers().some((layer) => layer.host === host)) return;
    this.layers.update((layers) => [...layers, { host, backdrop }]);
    if (this.layers().length === 1) this.scroll.enable();
    this.updateInert();
  }

  release(host: HTMLElement): void {
    this.layers.update((layers) => layers.filter((layer) => layer.host !== host));
    this.updateInert();
    if (!this.layers().length) this.scroll.disable();
  }

  isTop(host: HTMLElement): boolean {
    return this.layers().at(-1)?.host === host;
  }

  level(host: HTMLElement): number {
    return this.layers().reduce(
      (level, layer, index) =>
        host === layer.host || host.contains(layer.host) ? Math.max(level, index) : level,
      0,
    );
  }

  private updateInert(): void {
    for (const [element, value] of this.previousInert) {
      if (value === null) element.removeAttribute('inert');
      else element.setAttribute('inert', value);
    }
    this.previousInert.clear();

    // Start outside the host: CDK's focus-trap anchors live inside it.
    const active = this.layers().at(-1);
    let branch = active?.host;
    while (branch && branch !== this.document.body) {
      const parent = branch.parentElement;
      if (!parent) break;
      for (const sibling of Array.from(parent.children)) {
        if (
          sibling !== branch &&
          sibling !== active?.backdrop &&
          sibling instanceof HTMLElement &&
          !sibling.classList.contains('cdk-overlay-container')
        ) {
          this.previousInert.set(sibling, sibling.getAttribute('inert'));
          sibling.setAttribute('inert', '');
        }
      }
      branch = parent;
    }
  }
}
