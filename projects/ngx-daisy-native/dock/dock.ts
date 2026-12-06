import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';
import type { DsyButtonSize } from '@ngx-daisy/core/button';

@Component({
  selector: 'GridLayout[dsyDock]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': 'classes()', '[accessibilityLabel]': 'label()' },
  template: '<ng-content />',
  styleUrl: './dock.scss',
})
export class DsyDock {
  readonly size = input<DsyButtonSize>('md');
  readonly label = input('Primary navigation');
  protected readonly classes = computed(() => 'dsy-native-dock dsy-native-dock-' + this.size());
}

/** Styles one destination without replacing native button activation or selected state. */
@Directive({
  selector: 'Button[dsyDockItem]',
  standalone: true,
  host: { class: 'dsy-native-dock-item' },
})
export class DsyDockItem {}
