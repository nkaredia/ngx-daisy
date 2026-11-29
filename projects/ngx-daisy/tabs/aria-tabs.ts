import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  DestroyRef,
  ElementRef,
  Renderer2,
  ViewEncapsulation,
  computed,
  contentChild,
  contentChildren,
  effect,
  inject,
  input,
  signal,
  afterNextRender,
  booleanAttribute,
  viewChild,
  TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { DsyIdGenerator } from '@ngx-daisy/cdk/overlay';
import { Tabs, TabList, Tab, TabPanel, TabContent } from '@angular/aria/tabs';
import { injectDaisyUIClasses } from '@ngx-daisy/cdk/config';

/** An explicit tab-list boundary for the opt-in Angular Aria composition. */
@Directive({
  selector: '[dsyAriaTabList]',
  hostDirectives: [
    {
      directive: TabList,
      inputs: [
        'orientation',
        'wrap',
        'softDisabled',
        'focusMode',
        'selectionMode',
        'selectedTab',
        'disabled',
      ],
      outputs: ['selectedTabChange'],
    },
  ],
  host: {
    class: 'dsy-tab-list',
    '[class]': 'classes()',
    '[attr.aria-label]': 'label()',
  },
})
export class DsyAriaTabList {
  readonly label = input('Tabs', { alias: 'aria-label' });
  /** @internal Public Angular Aria directive used by this composition. */
  readonly interaction = inject(TabList);
  readonly tabs = contentChildren(DsyAriaTab, { descendants: true });
  private readonly root = inject(DsyAriaTabs);
  private readonly daisy = injectDaisyUIClasses();
  readonly classes = computed(() =>
    this.daisy(
      'tabs',
      { default: '', border: 'tabs-border', box: 'tabs-box', lift: 'tabs-lift' }[
        this.root.variant()
      ],
      { xs: 'tabs-xs', sm: 'tabs-sm', md: 'tabs-md', lg: 'tabs-lg', xl: 'tabs-xl' }[
        this.root.size()
      ],
      this.root.placement() === 'bottom' ? 'tabs-bottom' : 'tabs-top',
    ),
  );
}

/** Named-value tab; unlike dsyTab, this explicitly requires a value. */
@Directive({
  selector: 'button[dsyAriaTab]',
  hostDirectives: [{ directive: Tab, inputs: ['value', 'disabled', 'id'] }],
  host: {
    type: 'button',
    '[class]': 'classes()',
    '[disabled]': 'nativeDisabled()',
  },
})
export class DsyAriaTab {
  /** @internal The underlying public directive owns interaction and selected state. */
  readonly interaction = inject(Tab);
  private readonly list = inject(TabList);
  private readonly element = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;
  private readonly daisy = injectDaisyUIClasses();
  readonly disabled = computed(() => this.interaction.disabled() || this.list.disabled());
  readonly nativeDisabled = computed(() => this.disabled() && !this.list.softDisabled());
  readonly classes = computed(() =>
    this.daisy(
      'tab',
      this.interaction.selected() ? 'tab-active' : '',
      this.disabled() ? 'tab-disabled' : '',
    ),
  );
  constructor() {
    // Soft-disabled tabs may receive focus, but must not run app click handlers.
    const remove = inject(Renderer2).listen(
      this.element,
      'click',
      (event: Event) => {
        if (this.disabled()) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      },
      { capture: true },
    );
    inject(DestroyRef).onDestroy(remove);
  }
}

@Component({
  selector: '[dsyAriaTabPanel]',
  imports: [TabPanel, TabContent, NgTemplateOutlet],
  template: `<div ngTabPanel [value]="value()" [id]="panelId" [preserveContent]="preserveContent()">
    <ng-template ngTabContent>
      @if (content(); as source) {
        <ng-container [ngTemplateOutlet]="source.template" />
      } @else {
        <ng-content />
      }
    </ng-template>
  </div>`,
  host: {
    class: 'dsy-tab-panel',
    '[class]': 'daisy("tab-content")',
    '[hidden]': '!visible()',
    '[attr.inert]': 'visible() ? null : ""',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyAriaTabPanel {
  readonly value = input.required<string>();
  readonly preserveContent = input(true, { transform: booleanAttribute });
  readonly daisy = injectDaisyUIClasses();
  readonly panelId = inject(DsyIdGenerator).next('dsy-aria-tab-panel');
  private readonly interaction = viewChild(TabPanel);
  private readonly ready = signal(false);
  readonly visible = computed(() => this.ready() && (this.interaction()?.visible() ?? false));
  readonly content = contentChild(DsyAriaTabContent);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly root = inject(DsyAriaTabs);
  constructor() {
    afterNextRender(() => this.ready.set(true));
    effect(() => {
      if (!this.visible() && this.element.contains(this.element.ownerDocument.activeElement)) {
        const list = this.root.list()?.interaction;
        list?.findTab(list.selectedTab())?.element.focus();
      }
    });
  }
}

/** App-authored content rendered by the panel's Angular Aria content lifecycle. */
@Directive({ selector: 'ng-template[dsyAriaTabContent]' })
export class DsyAriaTabContent {
  readonly template = inject(TemplateRef<unknown>);
}

/** Aria composition alongside the unchanged numeric-index DsyTabs API. */
@Component({
  selector: 'dsy-aria-tabs',
  standalone: true,
  hostDirectives: [Tabs],
  template: '<ng-content />',
  styleUrl: './tabs.scss',
  host: {
    '[class]': 'classes()',
    '[attr.data-variant]': 'variant()',
    '[attr.data-placement]': 'placement()',
    '[attr.data-orientation]': 'list()?.interaction.orientation() ?? "horizontal"',
    '[attr.data-first-active]': 'firstActive()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyAriaTabs {
  readonly variant = input<'default' | 'border' | 'box' | 'lift'>('default');
  readonly size = input<'xs' | 'sm' | 'md' | 'lg' | 'xl'>('md');
  readonly placement = input<'top' | 'bottom'>('top');
  readonly list = contentChild(DsyAriaTabList);
  private readonly daisy = injectDaisyUIClasses();
  readonly firstActive = computed(() => this.list()?.tabs()[0]?.interaction.selected() ?? false);
  readonly classes = computed(() =>
    this.daisy(
      'tabs',
      this.variant() === 'lift' ? 'tabs-lift' : '',
      this.placement() === 'bottom' ? 'tabs-bottom' : 'tabs-top',
    ),
  );
}
