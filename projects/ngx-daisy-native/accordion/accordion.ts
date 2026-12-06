import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  effect,
  forwardRef,
  input,
  untracked,
} from '@angular/core';
import {
  DSY_NATIVE_ACCORDION,
  type DsyNativeAccordionContext,
  type DsyNativeAccordionItem,
} from '@ngx-daisy/native/collapse';

/** Opts projected native disclosures into coordinated expansion. */
@Component({
  selector: 'StackLayout[dsyAccordion]',
  standalone: true,
  providers: [{ provide: DSY_NATIVE_ACCORDION, useExisting: forwardRef(() => DsyAccordion) }],
  template: '<ng-content />',
  exportAs: 'dsyAccordion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyAccordion implements DsyNativeAccordionContext {
  readonly multi = input(false, { transform: booleanAttribute });
  private readonly items = new Set<DsyNativeAccordionItem>();
  private mostRecent?: DsyNativeAccordionItem;

  constructor() {
    effect(() => {
      if (!this.multi()) untracked(() => this.keepOneOpen());
    });
  }

  register(item: DsyNativeAccordionItem): () => void {
    this.items.add(item);
    return () => {
      this.items.delete(item);
      if (this.mostRecent === item) this.mostRecent = undefined;
    };
  }

  itemOpened(item: DsyNativeAccordionItem): void {
    if (!this.items.has(item) || !item.opened()) return;
    this.mostRecent = item;
    if (!this.multi()) this.keepOneOpen();
  }

  openAll(): void {
    if (this.multi()) for (const item of this.items) item.open();
  }

  closeAll(): void {
    for (const item of this.items) item.close();
  }

  private keepOneOpen(): void {
    const current = this.mostRecent?.opened()
      ? this.mostRecent
      : [...this.items].find((item) => item.opened());
    for (const item of this.items) if (item !== current) item.close();
  }
}
