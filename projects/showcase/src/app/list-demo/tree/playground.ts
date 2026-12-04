import { DsyTree } from '@ngx-daisy/cdk/list';
import type { Playground } from '../../playground/playground.types';
import { TreeExample } from '../example/tree-example';

export const playground: Playground = {
  components: [{ class: DsyTree /** Generate props during build */ }],
  previews: [TreeExample],
};
