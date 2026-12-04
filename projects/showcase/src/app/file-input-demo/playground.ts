import { DsyFileInput } from '@ngx-daisy/cdk/file-input';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { ExpenseReceipt } from './example/expense-receipt';
import { FileInputExample } from './example/file-input-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyFileInput /** Generate props during build */ }],
  previews: [FileInputExample],
  inlinePreviews: [
    { title: 'Choose an expense receipt', component: ExpenseReceipt, showTypescript: true },
  ],
};
