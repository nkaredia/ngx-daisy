import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import type { DsyButtonSize } from '@ngx-daisy/core/button';

/** Groups visual keycaps into one accessible shortcut when a label is supplied. */
@Component({
  selector: 'FlexboxLayout[dsyKbdGroup]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-kbd-group',
    '[accessible]': 'hasLabel()',
    '[accessibilityLabel]': 'label()',
    accessibilityRole: 'staticText',
  },
})
export class DsyKbdGroup {
  readonly label = input('');
  readonly hasLabel = computed(() => !!this.label().trim());
}

/** A visual keycap. The caller supplies the key text. */
@Component({
  selector: 'Label[dsyKbd]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: '',
  styleUrl: './kbd.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    '[text]': 'text()',
    '[accessibilityLabel]': 'label() || text()',
    '[accessibilityHidden]': 'groupLabelled()',
    accessibilityRole: 'staticText',
  },
})
export class DsyKbd {
  readonly text = input('');
  readonly label = input('');
  readonly size = input<DsyButtonSize>('md');
  private readonly group = inject(DsyKbdGroup, { optional: true, skipSelf: true });
  protected readonly groupLabelled = computed(() => this.group?.hasLabel() ?? false);
  protected readonly classes = computed(() => `dsy-native-kbd dsy-native-kbd-${this.size()}`);
}
