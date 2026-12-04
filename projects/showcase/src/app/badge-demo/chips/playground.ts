import { DsyChips } from '@ngx-daisy/cdk/badge';
import type { Playground } from '../../playground/playground.types';
import { ChipsExample } from '../example/chips-example';

export const playground: Playground = {
  components: [{ class: DsyChips /** Generate props during build */ }],
  previews: [ChipsExample],
};
