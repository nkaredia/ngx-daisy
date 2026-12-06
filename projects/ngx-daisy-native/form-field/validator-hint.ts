import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { DSY_NATIVE_FIELD } from './field-context';

/** Let a field place its schema-backed error or guidance in its authored layout. */
@Component({
  selector: 'Label[dsyValidatorHint]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: '',
  styleUrl: './validator-hint.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-field-message',
    textWrap: 'true',
    accessibilityLiveRegion: 'polite',
    '[class.dsy-native-field-error]': 'error()',
    '[text]': 'message()',
    '[visibility]': 'message() ? "visible" : "collapsed"',
    '[accessibilityHidden]': '!message()',
  },
})
export class DsyValidatorHint {
  /** Show the field's guidance until the field displays an error. */
  readonly showHint = input(false, { transform: booleanAttribute });
  private readonly field = inject(DSY_NATIVE_FIELD, { optional: true });
  protected readonly error = computed(() => this.field?.showError?.() ?? false);
  protected readonly message = computed(() =>
    this.error() || this.showHint() ? (this.field?.description() ?? '') : '',
  );
}
