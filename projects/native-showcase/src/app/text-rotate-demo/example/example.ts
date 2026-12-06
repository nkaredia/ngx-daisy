import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DSY_MOTION_CONFIG, nativeMotionEnabled } from '@ngx-daisy/native/motion';
import { DsyTextRotate } from '@ngx-daisy/native/text-rotate';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-text-rotate-preview',
  standalone: true,
  imports: [DsyButton, DsyTextRotate],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeTextRotatePreview {
  readonly values = input<PlaygroundValues>([]);
  private readonly config = inject(DSY_MOTION_CONFIG);
  protected readonly phrases = ['Plan the launch', 'Review the checklist', 'Share the result'];
  protected readonly running = signal(false);
  protected readonly loaded = signal(false);
  protected readonly index = linkedSignal(
    computed(() =>
      Math.max(
        0,
        Math.min(this.phrases.length - 1, Math.trunc(this.setting<number>('activeIndex', 0)) || 0),
      ),
    ),
  );

  constructor() {
    effect((cleanup) => {
      if (!this.loaded() || !this.running() || !nativeMotionEnabled(this.config)) return;
      const interval = setInterval(() => {
        if (nativeMotionEnabled(this.config)) this.advance();
      }, 3000);
      cleanup(() => clearInterval(interval));
    });
  }

  protected canStart(): boolean {
    return nativeMotionEnabled(this.config);
  }

  protected toggleRunning(): void {
    this.running.update((running) => !running);
  }

  protected advance(): void {
    this.index.update((index) => (index + 1) % this.phrases.length);
  }

  protected setting<T extends PlaygroundValue>(name: string, fallback: T): T {
    const group = this.values()[0];
    return group && Object.hasOwn(group, name) ? (group[name] as T) : fallback;
  }
}
