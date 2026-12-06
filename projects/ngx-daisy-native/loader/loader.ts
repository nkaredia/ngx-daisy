import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import { Application, type View } from '@nativescript/core';
import { DsyControlIcon } from '@ngx-daisy/native/control-icon';
import { DSY_MOTION_CONFIG, nativeMotionEnabled } from '@ngx-daisy/native/motion';
import { DsyProgress } from '@ngx-daisy/native/progress';
import { loaderArtwork } from './loader.artwork';

export type DsyLoaderVariant = 'spinner' | 'ring' | 'bar' | 'dots' | 'bars' | 'ball' | 'infinity';
export type DsyLoaderPlacement = 'inline' | 'overlay' | 'page';
export type DsyLoaderSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type DsyLoaderColor =
  | 'inherit'
  | 'neutral'
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'info'
  | 'success'
  | 'warning'
  | 'error';
export type DsyLoaderAnimation = 'auto' | 'spin' | 'pulse' | 'bounce' | 'none';
export type DsyLoaderSpeed = 'slow' | 'normal' | 'fast';

const autoAnimation = {
  spinner: 'spin',
  ring: 'spin',
  bar: 'pulse',
  dots: 'pulse',
  bars: 'pulse',
  ball: 'bounce',
  infinity: 'pulse',
} as const satisfies Record<DsyLoaderVariant, Exclude<DsyLoaderAnimation, 'auto' | 'none'>>;

/** A visual indicator that inherits the containing native layout, theme and accessibility preferences. */
@Component({
  selector: 'GridLayout[dsyLoader]',
  standalone: true,
  imports: [DsyControlIcon, DsyProgress],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './loader.html',
  styleUrl: './loader.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-loader',
    '[class]': 'hostClasses()',
    '[visibility]': 'active() ? "visible" : "collapsed"',
    '[accessible]': 'active()',
    '[accessibilityHidden]': '!active()',
    '[accessibilityLabel]': 'active() ? accessibleLabel() : ""',
    '[accessibilityRole]': 'active() && progress() !== null ? "progressBar" : "none"',
    '[accessibilityValue]': 'accessibleValue()',
    '[accessibilityLiveRegion]': 'active() && progress() === null ? "polite" : "none"',
    isUserInteractionEnabled: 'false',
    '(loaded)': 'refreshMotion()',
    '(unloaded)': 'motionAllowed.set(false)',
  },
})
export class DsyLoader {
  readonly variant = input<DsyLoaderVariant>('spinner');
  readonly placement = input<DsyLoaderPlacement>('inline');
  readonly size = input<DsyLoaderSize>('md');
  readonly color = input<DsyLoaderColor>('inherit', { alias: 'dsyColor' });
  readonly label = input('Loading');
  readonly showLabel = input(false, { transform: booleanAttribute });
  readonly active = input(true, { transform: booleanAttribute });
  readonly animation = input<DsyLoaderAnimation>('auto');
  readonly speed = input<DsyLoaderSpeed>('normal');
  /** Only ring and bar display a percentage. A missing or non-finite value is indeterminate. */
  readonly value = input<number | null, string | number | null | undefined>(null, {
    transform: (value) => (value == null || value === '' ? null : numberAttribute(value)),
  });
  readonly indicatorClass = input('');
  readonly labelClass = input('');

  private readonly host = inject<ElementRef<View>>(ElementRef).nativeElement;
  private readonly motion = inject(DSY_MOTION_CONFIG);
  protected readonly motionAllowed = signal(false);
  protected readonly inline = computed(() => this.placement() === 'inline');
  protected readonly accessibleLabel = computed(() => this.label().trim() || 'Loading');
  protected readonly progress = computed(() => {
    const value = this.value();
    if (value === null || !Number.isFinite(value)) return null;
    return this.variant() === 'bar' || this.variant() === 'ring'
      ? Math.max(0, Math.min(100, value))
      : null;
  });
  protected readonly accessibleValue = computed(() => {
    const progress = this.progress();
    return this.active() && progress !== null ? `${Math.round(progress)}%` : '';
  });
  protected readonly nativeSpinner = computed(
    () =>
      this.variant() === 'spinner' &&
      this.motionAllowed() &&
      this.animation() === 'auto' &&
      this.speed() === 'normal',
  );
  protected readonly spinnerStyle = computed(() =>
    this.size() === 'lg' || this.size() === 'xl' ? 'large' : 'medium',
  );
  protected readonly spinnerScale = computed(
    () => ({ xs: 0.65, sm: 0.82, md: 1, lg: 1, xl: 1.2 })[this.size()],
  );
  protected readonly progressColor = computed(() => {
    const color = this.color();
    return color === 'inherit' ? undefined : color;
  });
  protected readonly art = computed(() => {
    const variant = this.variant();
    return variant === 'spinner' || variant === 'ring' || variant === 'infinity'
      ? loaderArtwork(variant, this.progress())
      : null;
  });
  protected readonly artworkSize = computed(
    () => ({ xs: 16, sm: 22, md: 28, lg: 38, xl: 48 })[this.size()],
  );
  protected readonly hostClasses = computed(
    () => `dsy-native-loader-${this.placement()} dsy-native-loader-color-${this.color()}`,
  );
  protected readonly visualClasses = computed(() =>
    [
      `dsy-native-loader-size-${this.size()}`,
      this.variant() === 'bar' ? 'dsy-native-loader-bar' : '',
      this.indicatorClass(),
    ]
      .filter(Boolean)
      .join(' '),
  );
  protected readonly motionClasses = computed(() => {
    const animation = this.animation();
    if (
      !this.motionAllowed() ||
      this.nativeSpinner() ||
      animation === 'none' ||
      this.progress() !== null
    )
      return '';
    const selected = animation === 'auto' ? autoAnimation[this.variant()] : animation;
    return `dsy-native-loader-motion-${selected} dsy-native-loader-speed-${this.speed()}`;
  });

  constructor() {
    const resume = () => this.refreshMotion();
    Application.on?.('resume', resume);
    inject(DestroyRef).onDestroy(() => Application.off?.('resume', resume));
  }

  protected refreshMotion(): void {
    this.motionAllowed.set(this.host.isLoaded && nativeMotionEnabled(this.motion));
  }
}
