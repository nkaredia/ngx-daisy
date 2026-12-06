import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  signal,
  untracked,
} from '@angular/core';
import type { DsyButtonSize } from '@ngx-daisy/core/button';
import { restoreDisclosureFocus } from '@ngx-daisy/native/collapse';
import { bindNativeButtonFeedback } from '@ngx-daisy/native/motion';
import type { Button, View } from '@nativescript/core';

export type DsyTabOrientation = 'horizontal' | 'vertical';
export type DsyTabPlacement = 'top' | 'bottom';
export type DsyTabVariant = 'default' | 'border' | 'box' | 'lift';

@Component({
  selector: 'GridLayout[dsyTabs]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './tabs.html',
  styleUrl: './tabs.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-tabs' },
})
export class DsyTabs {
  readonly selectedIndex = model(0);
  readonly selectedValue = model<string | undefined>(undefined);
  readonly label = input('Tabs');
  readonly orientation = input<DsyTabOrientation>('horizontal');
  readonly placement = input<DsyTabPlacement>('top');
  readonly variant = input<DsyTabVariant>('default');
  readonly size = input<DsyButtonSize>('md');
  readonly listClass = input('');
  readonly items = contentChildren(DsyTab, { descendants: false });
  readonly panels = contentChildren(DsyTabPanel, { descendants: false });

  private readonly selectionBy = linkedSignal<
    { index: number; value: string | undefined },
    'index' | 'value'
  >({
    source: () => ({ index: this.selectedIndex(), value: this.selectedValue() }),
    computation: (selection, previous) => {
      if (!previous || selection.value !== previous.source.value) {
        return selection.value === undefined ? 'index' : 'value';
      }
      return selection.index === previous.source.index ? previous.value : 'index';
    },
  });

  readonly index = computed(() => {
    const items = this.items();
    const index =
      this.selectionBy() === 'value'
        ? items.findIndex((tab) => tab.value() === this.selectedValue())
        : Math.max(0, Math.min(items.length - 1, Math.trunc(this.selectedIndex()) || 0));
    return items[index] && !items[index].disabled()
      ? index
      : items.findIndex((tab) => !tab.disabled());
  });

  readonly activeTab = computed<DsyTab | undefined>(() => this.items()[this.index()]);
  protected readonly vertical = computed(() => this.orientation() === 'vertical');
  protected readonly listPosition = computed(() => (this.placement() === 'bottom' ? 1 : 0));
  protected readonly listClasses = computed(() =>
    [`dsy-native-tab-list-${this.variant()}`, this.listClass()].filter(Boolean).join(' '),
  );

  select(tab: DsyTab): void {
    const index = this.items().indexOf(tab);
    if (index < 0 || tab.disabled()) return;
    const value = tab.value();
    const named =
      value !== undefined &&
      (this.selectionBy() === 'value' || this.panels().some((panel) => panel.value() === value));
    this.selectedIndex.set(index);
    this.selectedValue.set(value);
    this.selectionBy.set(named ? 'value' : 'index');
  }

  isPanelActive(panel: DsyTabPanel): boolean {
    const value = panel.value();
    const explicitIndex = panel.panelIndex();
    const panelIndex =
      value !== undefined
        ? this.items().findIndex((tab) => tab.value() === value)
        : Number.isInteger(explicitIndex) && explicitIndex >= 0
          ? explicitIndex
          : this.panels().indexOf(panel);
    return panelIndex >= 0 && panelIndex === this.index();
  }
}

/** A real native Button with the selected state of its owning Tabs. */
@Component({
  selector: 'Button[dsyTab]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    '[text]': 'text()',
    '[isEnabled]': '!disabled()',
    '[accessibilityLabel]': 'label() || text()',
    '[accessibilityHint]': 'tabs?.label() ?? ""',
    '[accessibilityState]': 'disabled() ? "disabled" : selected() ? "selected" : null',
    accessibilityRole: 'button',
    accessible: 'true',
    '(tap)': 'tabs?.select(this)',
  },
})
export class DsyTab {
  readonly text = input('');
  readonly label = input('');
  readonly value = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly tabs = inject(DsyTabs, { optional: true, skipSelf: true });
  readonly view = inject<ElementRef<Button>>(ElementRef).nativeElement;
  protected readonly selected = computed(() => this.tabs?.activeTab() === this);
  protected readonly classes = computed(() =>
    [
      'dsy-native-tab',
      `dsy-native-tab-${this.tabs?.size() ?? 'md'}`,
      `dsy-native-tab-variant-${this.tabs?.variant() ?? 'default'}`,
      this.selected() ? 'dsy-native-tab-selected' : '',
      this.disabled() ? 'dsy-native-tab-disabled' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  constructor() {
    bindNativeButtonFeedback(() => !this.disabled());
  }
}

/** A retained native panel whose accessibility and focus follow tab selection. */
@Directive({
  selector: '[dsyTabPanel]',
  standalone: true,
  host: {
    class: 'dsy-native-tab-panel',
    '[attr.visibility]': 'active() ? "visible" : "collapse"',
    '[attr.accessibilityHidden]': '!active()',
    '[attr.isUserInteractionEnabled]': 'active()',
  },
})
export class DsyTabPanel {
  readonly panelIndex = input(-1, { alias: 'dsyTabPanel', transform: numberAttribute });
  readonly value = input<string>();
  private readonly owner = inject(DsyTabs, { optional: true, skipSelf: true });
  private readonly view = inject<ElementRef<View>>(ElementRef).nativeElement;
  protected readonly active = signal(false);

  constructor() {
    effect(() => {
      const shown = this.owner?.isPanelActive(this) ?? true;
      if (!shown && untracked(this.active) && this.view.isLoaded) {
        restoreDisclosureFocus(this.view, this.owner?.activeTab()?.view);
      }
      this.active.set(shown);
    });
  }
}
