import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  output,
  viewChild,
  viewChildren,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import type { Button } from '@nativescript/core';
import { DsyButton, type DsyButtonColor, type DsyButtonSize } from '@ngx-daisy/native/button';
import { DsyButtonIcon } from '@ngx-daisy/native/control-icon';
import { DSY_NATIVE_FIELD } from '@ngx-daisy/native/form-field';
import { DsyRange } from '@ngx-daisy/native/range';
import { Circle, Heart, Star, StarHalf } from 'lucide';

export type DsyRatingShape = 'star' | 'heart' | 'circle';

const icons = { star: Star, heart: Heart, circle: Circle };
const iconSizes: Record<DsyButtonSize, number> = { xs: 16, sm: 18, md: 20, lg: 24, xl: 28 };

/** A numeric rating composed of native buttons, with a native slider for half steps. */
@Component({
  selector: 'StackLayout[dsyRating]',
  standalone: true,
  imports: [DsyButton, DsyButtonIcon, DsyRange],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './rating.html',
  styleUrl: './rating.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[visibility]': 'hidden() ? "collapse" : "visible"',
    '[accessibilityHidden]': 'hidden()',
  },
})
export class DsyRating implements FormValueControl<number | null> {
  readonly value = model<number | null>(null);
  readonly max = input<number | undefined, unknown>(undefined, {
    transform: (value) => (value == null ? undefined : numberAttribute(value)),
  });
  readonly half = input(false, { transform: booleanAttribute });
  readonly allowClear = input(false, { transform: booleanAttribute });
  readonly size = input<DsyButtonSize>('md');
  readonly shape = input<DsyRatingShape>('star');
  readonly color = input<DsyButtonColor>('primary', { alias: 'dsyColor' });
  readonly label = input('');
  readonly description = input('');
  readonly itemClass = input('');
  readonly sliderClass = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly hidden = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly touch = output<void>();

  private readonly field = inject(DSY_NATIVE_FIELD, { optional: true });
  private readonly choices = viewChildren<unknown, ElementRef<Button>>('choice', {
    read: ElementRef,
  });
  private readonly slider = viewChild(DsyRange);
  readonly accessibleLabel = computed(() => this.label() || this.field?.label() || 'Rating');
  readonly accessibleDescription = computed(
    () => this.description() || this.field?.description() || '',
  );
  protected readonly blocked = computed(() => this.disabled() || this.readonly() || this.hidden());
  protected readonly count = computed(() => {
    const max = this.max() ?? 5;
    return Number.isFinite(max) ? Math.max(1, Math.min(20, Math.floor(max))) : 5;
  });
  protected readonly values = computed(() =>
    Array.from({ length: this.count() }, (_, index) => index + 1),
  );
  protected readonly displayed = computed(() => {
    const value = this.value();
    return value == null || !Number.isFinite(value)
      ? 0
      : Math.max(0, Math.min(value, this.count()));
  });
  protected readonly iconSize = computed(() => iconSizes[this.size()]);
  protected readonly lastColoredMark = computed(() => Math.ceil(this.displayed()));
  protected readonly selectionText = computed(() =>
    this.displayed() === 0 ? 'No rating' : `${this.displayed()} of ${this.count()}`,
  );
  protected readonly sliderMin = computed(() =>
    this.allowClear() || this.displayed() === 0 ? 0 : 0.5,
  );

  protected artwork(mark: number) {
    return this.shape() === 'star' && this.half() && this.displayed() === mark - 0.5
      ? StarHalf
      : icons[this.shape()];
  }

  protected choiceText(mark: number): string {
    return `${this.accessibleLabel()}, ${mark} of ${this.count()}`;
  }

  protected select(next: unknown): void {
    if (this.blocked()) return;
    if (next === 0 && this.allowClear()) next = null;
    if (
      next !== null &&
      (typeof next !== 'number' ||
        !Number.isFinite(next) ||
        next < (this.half() ? 0.5 : 1) ||
        next > this.count() ||
        !Number.isInteger(next * (this.half() ? 2 : 1)))
    )
      return;
    if (next === null && !this.allowClear()) return;
    // Some iOS Button configurations deliver the same native press more than once.
    if (next === this.value()) return;
    this.value.set(next);
    this.touch.emit();
  }

  focus(): void {
    if (this.blocked()) return;
    const slider = this.slider();
    if (slider) {
      slider.focus();
      return;
    }
    const options = this.choices();
    const index = this.lastColoredMark() - 1;
    (options[index] ?? options[0])?.nativeElement.focus();
  }
}
