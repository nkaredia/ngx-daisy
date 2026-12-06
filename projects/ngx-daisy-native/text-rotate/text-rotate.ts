import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import {
  DSY_MOTION_CONFIG,
  DsyMotionController,
  nativeMotionEnabled,
} from '@ngx-daisy/native/motion';
import type { View } from '@nativescript/core';

/** Shows the phrase selected by the application and fades in a changed phrase. */
@Component({
  selector: 'Label[dsyTextRotate]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: '',
  styleUrl: './text-rotate.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-text-rotate',
    '[text]': 'text()',
    '[accessibilityLabel]': 'name()',
    accessibilityRole: 'staticText',
    accessibilityLiveRegion: 'none',
    '(loaded)': 'loaded.set(true)',
    '(unloaded)': 'unload()',
    textWrap: 'true',
  },
})
export class DsyTextRotate {
  readonly items = input<readonly string[]>([]);
  readonly activeIndex = input(0, { transform: numberAttribute });
  readonly label = input('');
  readonly animated = input(true, { transform: booleanAttribute });
  /** Duration of the transition for a single app-owned selection change. */
  readonly duration = input(180, { transform: numberAttribute });

  private readonly view = inject<ElementRef<View>>(ElementRef).nativeElement;
  private readonly config = inject(DSY_MOTION_CONFIG);
  private readonly motion = new DsyMotionController(this.view, this.config);
  private readonly visible = computed(() => this.items().slice(0, 6));
  protected readonly loaded = signal(false);
  private previous = '';
  protected readonly text = computed(() => {
    const items = this.visible();
    const index = this.activeIndex();
    return items[Math.max(0, Math.min(items.length - 1, Math.trunc(index) || 0))] ?? '';
  });
  protected readonly name = computed(
    () => this.label() || this.visible().filter(Boolean).join(', '),
  );

  constructor() {
    effect(() => {
      const next = this.text();
      const previous = this.previous;
      this.previous = next;
      const duration = this.duration();
      if (
        !this.loaded() ||
        !this.animated() ||
        !nativeMotionEnabled(this.config) ||
        !Number.isFinite(duration) ||
        duration <= 0
      ) {
        this.resetMotion();
        return;
      }
      if (!previous || !next || previous === next) return;
      this.motion.cancel();
      this.view.opacity = 0;
      this.view.translateY = 6;
      void this.motion.to({ opacity: 1, translate: { x: 0, y: 0 } }, duration);
    });
    inject(DestroyRef).onDestroy(() => this.motion.cancel());
  }

  protected unload(): void {
    this.loaded.set(false);
    this.resetMotion();
  }

  private resetMotion(): void {
    this.motion.cancel();
    this.view.opacity = 1;
    this.view.translateY = 0;
  }
}
