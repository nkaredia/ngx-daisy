import type { Playground } from '../playground/playground.types';
import { StepsExample } from './example/steps-example';

export const playground: Playground = {
  components: [],
  previews: [],
  inlinePreviews: [
    { title: 'Workspace setup status', component: StepsExample, showTypescript: true },
  ],
};
