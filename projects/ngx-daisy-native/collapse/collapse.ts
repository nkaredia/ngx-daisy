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
  untracked,
  viewChild,
} from '@angular/core';
import { isAndroid, type Button, type View } from '@nativescript/core';
import { ChevronDown, ChevronUp, Minus, Plus } from 'lucide';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyControlIcon } from '@ngx-daisy/native/control-icon';
import { DSY_NATIVE_ACCORDION } from './accordion-context';
import { blockDisclosureFocus, restoreDisclosureFocus } from './disclosure-focus';
import { bindDisclosureMotion } from './disclosure-motion';

export type DsyCollapseIndicator = 'arrow' | 'plus' | 'none';
export type DsyCollapseTrigger = 'title' | 'button';

/** A native Button disclosure that retains application content and state. */
@Component({
  selector: 'StackLayout[dsyCollapse]',
  standalone: true,
  imports: [DsyButton, DsyControlIcon],
  schemas: [NO_ERRORS_SCHEMA],
  // Keep nested disclosures independent unless they declare their own accordion.
  providers: [{ provide: DSY_NATIVE_ACCORDION, useValue: null }],
  templateUrl: './collapse.html',
  styleUrl: './collapse.scss',
  exportAs: 'dsyCollapse',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-collapse',
    '[class.dsy-native-collapse-open]': 'opened()',
  },
})
export class DsyCollapse {
  readonly title = input('Details');
  readonly opened = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly indicator = input<DsyCollapseIndicator>('none');
  readonly trigger = input<DsyCollapseTrigger>('title');
  readonly openLabel = input('Show details');
  readonly closeLabel = input('Hide details');
  readonly expandedLabel = input('Expanded');
  readonly collapsedLabel = input('Collapsed');
  readonly titleClass = input('');
  readonly contentClass = input('');

  private readonly host = inject<ElementRef<View>>(ElementRef).nativeElement;
  private readonly accordion = inject(DSY_NATIVE_ACCORDION, { optional: true, skipSelf: true });
  private readonly heading = viewChild<unknown, ElementRef<Button>>('heading', {
    read: ElementRef,
  });
  private readonly clip = viewChild<unknown, ElementRef<View>>('clip', { read: ElementRef });
  private readonly body = viewChild<unknown, ElementRef<View>>('body', { read: ElementRef });
  protected readonly android = isAndroid;
  protected readonly buttonOnly = computed(() => this.trigger() === 'button');
  protected readonly buttonText = computed(() =>
    this.buttonOnly() ? (this.opened() ? this.closeLabel() : this.openLabel()) : this.title(),
  );
  protected readonly accessibleTitle = computed(() =>
    this.buttonOnly() ? `${this.title()}, ${this.buttonText()}` : this.title(),
  );
  protected readonly indicatorIcon = computed(() => {
    if (this.indicator() === 'arrow') return this.opened() ? ChevronUp : ChevronDown;
    if (this.indicator() === 'plus') return this.opened() ? Minus : Plus;
    return undefined;
  });
  protected readonly retained = bindDisclosureMotion(
    this.host,
    () => this.clip()?.nativeElement,
    () => this.body()?.nativeElement,
    () => this.opened(),
    (panel) => restoreDisclosureFocus(panel, this.heading()?.nativeElement),
  );

  constructor() {
    const unregister = this.accordion?.register(this);
    if (unregister) inject(DestroyRef).onDestroy(unregister);
    effect(() => {
      if (this.opened() && this.accordion) untracked(() => this.accordion?.itemOpened(this));
    });
    if (this.android) {
      effect((cleanup) => {
        const panel = this.clip()?.nativeElement;
        if (panel && !this.opened()) cleanup(blockDisclosureFocus(panel));
      });
    }
  }

  open(): void {
    if (this.opened()) return;
    this.opened.set(true);
    this.accordion?.itemOpened(this);
  }

  close(): void {
    if (!this.opened()) return;
    const panel = this.clip()?.nativeElement;
    if (panel?.isLoaded) restoreDisclosureFocus(panel, this.heading()?.nativeElement);
    this.opened.set(false);
  }

  toggle(): void {
    if (this.disabled()) return;
    if (this.opened()) this.close();
    else this.open();
  }

  focus(): void {
    if (!this.disabled()) this.heading()?.nativeElement.focus();
  }
}
