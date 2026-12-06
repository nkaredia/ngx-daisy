import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import type { DsyButtonColor } from '@ngx-daisy/core/button';
import { DsyRange } from '@ngx-daisy/native/range';
import type { EventData, View } from '@nativescript/core';

@Directive({ selector: '[dsyDiffBefore]', standalone: true })
export class DsyDiffBefore {}

@Directive({ selector: '[dsyDiffAfter]', standalone: true })
export class DsyDiffAfter {}

function displayPercent(value: number): number {
  return Math.round(Math.max(0, Math.min(100, Number.isFinite(value) ? value : 50)));
}

/** Reveals two projected native layers with one accessible platform slider. */
@Component({
  selector: 'StackLayout[dsyDiff]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  imports: [DsyRange],
  templateUrl: './diff.html',
  styleUrl: './diff.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-diff' },
})
export class DsyDiff {
  readonly position = model(50);
  readonly label = input('Comparison position');
  readonly description = input('');
  readonly beforeLabel = input('Before');
  readonly afterLabel = input('After');
  readonly beforeDescription = input('');
  readonly afterDescription = input('');
  readonly stageHeight = input(200, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly color = input<DsyButtonColor>('primary', { alias: 'dsyColor' });
  readonly stageClass = input('');
  readonly dividerClass = input('');
  readonly sliderClass = input('');
  readonly valueText = input<((position: number) => string) | null>(null);

  private readonly stage = signal({ width: 0, rtl: false });
  protected readonly safePosition = computed(() => displayPercent(this.position()));
  protected readonly presentationHeight = computed(() => {
    const height = this.stageHeight();
    return Number.isFinite(height) && height > 0 ? height : 200;
  });
  protected readonly dividerAlignment = computed(() => (this.stage().rtl ? 'right' : 'left'));
  protected readonly dividerX = computed(() => {
    const { width, rtl } = this.stage();
    return (width * this.safePosition() * (rtl ? -1 : 1)) / 100;
  });
  protected readonly clipPath = computed(() => {
    const position = this.safePosition();
    if (position === 100) return null;
    const rtl = this.stage().rtl;
    const first = rtl ? 100 - position : 0;
    const last = rtl ? 100 : position;
    return `polygon(${first}% 0%, ${last}% 0%, ${last}% 100%, ${first}% 100%)`;
  });
  protected readonly beforeName = computed(() =>
    [this.beforeLabel(), this.beforeDescription()].filter(Boolean).join(', '),
  );
  protected readonly afterName = computed(() =>
    [this.afterLabel(), this.afterDescription()].filter(Boolean).join(', '),
  );
  protected readonly sliderValue = computed(
    () => this.valueText()?.(this.safePosition()) ?? `${this.safePosition()}% before`,
  );

  protected measure(raw: unknown): void {
    const view = (raw as EventData).object as View;
    const measured = view.getActualSize();
    if (!measured?.width) return;
    const current = this.stage();
    const rtl = view.direction === 'rtl';
    if (current.width !== measured.width || current.rtl !== rtl)
      this.stage.set({ width: measured.width, rtl });
  }

  protected update(event: unknown): void {
    // The native renderer can also dispatch its PropertyChangeData on valueChange.
    if (!this.disabled() && typeof event === 'number' && Number.isFinite(event))
      this.position.set(displayPercent(event));
  }
}
