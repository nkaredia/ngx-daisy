import { DsyJoin, DsyJoinItem } from '@ngx-daisy/cdk/join';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { FormattingToolbarExample } from './example/formatting-toolbar-example';
import { JoinExample } from './example/join-example';
import { TaskFilterExample } from './example/task-filter-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview, PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyJoin /** Generate props during build */ },
    { class: DsyJoinItem /** Generate props during build */ },
  ],
  previews: [JoinExample],
  inlinePreviews: [
    { title: 'Task filter', component: TaskFilterExample, showTypescript: true },
    { title: 'Command toolbar', component: FormattingToolbarExample, showTypescript: true },
  ],
};
