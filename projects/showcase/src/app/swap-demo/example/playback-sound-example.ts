import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { LucideVolume2, LucideVolumeX } from '@lucide/angular';
import { DsySwap } from '@ngx-daisy/cdk/swap';

@Component({
  selector: 'demo-playback-sound-example',
  imports: [DsySwap, LucideVolume2, LucideVolumeX],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="flex items-center gap-3">
      <dsy-swap [(checked)]="muted" aria-label="Mute audio">
        <svg dsySwapOff lucideVolume2 size="1.25rem" aria-hidden="true"></svg>
        <svg dsySwapOn lucideVolumeX size="1.25rem" aria-hidden="true"></svg>
      </dsy-swap>
      <p class="text-sm">Sound {{ muted() ? 'muted' : 'on' }}</p>
    </div>
  `,
})
export class PlaybackSoundExample {
  readonly muted = signal(false);
}
