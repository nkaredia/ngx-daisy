import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
} from '@angular/core';
import type { DsyButtonSize } from '@ngx-daisy/core/button';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyCollapse } from '@ngx-daisy/native/collapse';
import { DsyLink } from '@ngx-daisy/native/link';

export type DsyMenuOrientation = 'horizontal' | 'vertical';

/** An in-page navigation list. The application owns its navigation state. */
@Component({
  selector: 'StackLayout[dsyMenu]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: '<ng-content />',
  styleUrl: './navigation-menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': 'classes()', '[orientation]': 'orientation()' },
})
export class DsyMenu {
  readonly orientation = input<DsyMenuOrientation>('vertical');
  readonly size = input<DsyButtonSize>('md');
  protected readonly classes = computed(
    () => `dsy-native-navigation-menu dsy-native-navigation-menu-${this.size()}`,
  );
}

/** Apply to a real native DsyLink or DsyButton. */
@Directive({
  selector: 'Button[dsyLink][dsyMenuItem], Button[dsyButton][dsyMenuItem]',
  standalone: true,
  host: {
    class: 'dsy-native-navigation-menu-row',
    '[class.dsy-native-navigation-menu-row-active]': 'active()',
  },
})
export class DsyMenuItem {
  private readonly item =
    inject(DsyLink, { optional: true, self: true }) ??
    inject(DsyButton, { optional: true, self: true });
  protected readonly active = computed(() => this.item?.active() ?? false);
}

@Directive({
  selector: 'Label[dsyMenuTitle]',
  standalone: true,
  host: {
    class: 'dsy-native-navigation-menu-title',
    accessibilityRole: 'header',
    textWrap: 'true',
  },
})
export class DsyMenuTitle {}

/** An inline submenu using the same native disclosure behavior as Collapse. */
@Component({
  selector: 'StackLayout[dsyMenuSubmenu]',
  standalone: true,
  imports: [DsyCollapse],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout
      dsyCollapse
      [title]="title()"
      [opened]="opened()"
      (openedChange)="opened.set($event)"
      [disabled]="disabled()"
      [contentClass]="contentClass()"
      indicator="arrow"
    >
      <ng-content />
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyMenuSubmenu {
  readonly title = input('More');
  readonly opened = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly contentClass = input('');
}
