import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  input,
} from '@angular/core';
import { DSY_NATIVE_FIELD } from './field-context';

export interface DsyLabelTarget {
  focus(): unknown;
}

/** Style an authored native label and optionally forward a tap to a control. */
@Component({
  selector: 'Label[dsyLabel]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: '',
  styleUrl: './label.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-field-label',
    textWrap: 'true',
    '[accessible]': '!decorative()',
    '[accessibilityHidden]': 'decorative()',
    '(tap)': 'focusTarget()',
  },
})
export class DsyLabel {
  /** Hide a visual copy of a label already supplied by the control. */
  readonly decorative = input(false, { transform: booleanAttribute });
  readonly target = input<DsyLabelTarget | undefined>(undefined, { alias: 'dsyLabelFor' });
  private readonly field = inject(DSY_NATIVE_FIELD, { optional: true });

  protected focusTarget(): void {
    const target = this.target();
    if (target) target.focus();
    else this.field?.focus?.();
  }
}
