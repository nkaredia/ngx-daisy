import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  contentChild,
  contentChildren,
  effect,
  forwardRef,
  input,
} from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { DSY_NATIVE_FIELD, type DsyNativeFieldContext } from './field-context';
import { DsyLabel } from './label';
import { DsyValidatorHint } from './validator-hint';

/** Labels, helper/error text and native focus for one projected Signal Forms binding. */
@Component({
  selector: 'StackLayout[dsyFormField]',
  standalone: true,
  imports: [DsyLabel, DsyValidatorHint],
  schemas: [NO_ERRORS_SCHEMA],
  providers: [{ provide: DSY_NATIVE_FIELD, useExisting: forwardRef(() => DsyFormField) }],
  template: `
    @if (label() && !projectedLabel()) {
      <Label dsyLabel [text]="label() + (state()?.required() ? ' *' : '')"></Label>
    }
    <ng-content />
    @if (description() && !projectedHint()) {
      <Label dsyValidatorHint showHint></Label>
    }
  `,
  styleUrl: './form-field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-form-field',
    '[visibility]': 'state()?.hidden() ? "collapsed" : "visible"',
  },
})
export class DsyFormField implements DsyNativeFieldContext {
  readonly label = input('');
  readonly hint = input('');
  /** Optional explicit error for controls used without FormField. */
  readonly error = input('');
  readonly errorFallback = input('Check this field.');
  protected readonly projectedLabel = contentChild(DsyLabel, { descendants: false });
  protected readonly projectedHint = contentChild(DsyValidatorHint, { descendants: false });
  private readonly bindings = contentChildren(FormField, { descendants: true });
  readonly state = computed(() => this.bindings().at(0)?.state());
  readonly showError = computed(
    () => !!this.error() || !!(this.state()?.invalid() && this.state()?.touched()),
  );
  readonly description = computed(() =>
    this.showError()
      ? this.error() || this.state()?.errors()[0]?.message || this.errorFallback()
      : this.hint(),
  );
  constructor() {
    effect(() => {
      if (this.bindings().length > 1)
        throw new Error(
          'dsyFormField supports one form binding. Use a separate wrapper for each field.',
        );
    });
  }
  focus(): void {
    this.state()?.focusBoundControl();
  }
}
