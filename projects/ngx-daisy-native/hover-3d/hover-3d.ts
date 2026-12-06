import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import {
  DSY_MOTION_CONFIG,
  DsyMotionController,
  nativeMotionEnabled,
} from '@ngx-daisy/native/motion';
import type { View } from '@nativescript/core';

/** Applies a decorative tilt under explicit application control. */
@Component({
  selector: 'GridLayout[dsyHover3d]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout #surface class="dsy-native-hover-3d-surface" [class]="surfaceClass()">
      <ng-content />
    </GridLayout>
  `,
  styleUrl: './hover-3d.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '(loaded)': 'loaded.set(true)',
    '(unloaded)': 'unload()',
  },
})
export class DsyHover3d {
  readonly tilted = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly angle = input(10, { transform: numberAttribute });
  readonly duration = input(180, { transform: numberAttribute });
  readonly surfaceClass = input('');
  private readonly config = inject(DSY_MOTION_CONFIG);
  private readonly surface = viewChild<unknown, ElementRef<View>>('surface', { read: ElementRef });
  private motion?: { view: View; controller: DsyMotionController };
  protected readonly loaded = signal(false);

  constructor() {
    effect(() => {
      const view = this.surface()?.nativeElement;
      if (view !== this.motion?.view) {
        this.unsetTilt();
        this.motion = view
          ? { view, controller: new DsyMotionController(view, this.config) }
          : undefined;
      }
      if (!this.motion) return;
      const degrees = this.angle();
      const duration = this.duration();
      if (!this.loaded() || this.disabled() || !nativeMotionEnabled(this.config)) {
        this.unsetTilt();
        return;
      }
      const angle =
        this.tilted() && Number.isFinite(degrees) ? Math.max(-24, Math.min(24, degrees)) : 0;
      this.motion.view.perspective = 700;
      void this.motion.controller.to(
        { rotate: { x: angle * 0.6, y: -angle, z: 0 } },
        Number.isFinite(duration) ? Math.max(0, duration) : 180,
      );
    });
    inject(DestroyRef).onDestroy(() => this.unsetTilt());
  }

  protected unload(): void {
    this.loaded.set(false);
    this.unsetTilt();
  }

  private unsetTilt(): void {
    const motion = this.motion;
    if (!motion) return;
    motion.controller.cancel();
    motion.view.rotateX = 0;
    motion.view.rotateY = 0;
  }
}
