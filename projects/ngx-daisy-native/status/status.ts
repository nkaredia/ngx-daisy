import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';
import type { DsyButtonColor, DsyButtonSize } from '@ngx-daisy/core/button';

/** A compact theme-aware status mark. A label exposes it as native static text. */
@Component({
  selector: 'GridLayout[dsyStatus]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: '',
  styleUrl: './status.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    '[accessible]': '!!label()',
    '[accessibilityHidden]': '!label()',
    '[accessibilityLabel]': 'label()',
    accessibilityRole: 'text',
    isUserInteractionEnabled: 'false',
    verticalAlignment: 'middle',
    horizontalAlignment: 'center',
  },
})
export class DsyStatus {
  readonly color = input<DsyButtonColor>(undefined, { alias: 'dsyColor' });
  readonly size = input<DsyButtonSize>('md');
  readonly label = input('');
  protected readonly classes = computed(() =>
    [
      'dsy-native-status',
      `dsy-native-status-${this.size()}`,
      this.color() ? `dsy-native-status-${this.color()}` : '',
    ]
      .filter(Boolean)
      .join(' '),
  );
}
