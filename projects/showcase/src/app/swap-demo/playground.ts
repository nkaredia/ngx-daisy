import { DsySwap } from '@ngx-daisy/cdk/swap';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { SwapExample } from './example/swap-example';
import { PlaybackSoundExample } from './example/playback-sound-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsySwap /** Generate props during build */ }],
  previews: [SwapExample],
  inlinePreviews: [
    { title: 'Playback sound', component: PlaybackSoundExample, showTypescript: true },
  ],
};
