import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyStack, DsyStackItem } from '@ngx-daisy/native/stack';

@Component({
  selector: 'app-stacks-variations',
  standalone: true,
  imports: [DsyStack, DsyStackItem],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyStack position="start" [offset]="12">
      <Label dsyStackItem text="Current proposal" class="rounded-box bg-base-200 px-5 py-4"></Label>
      <Label dsyStackItem text="Previous proposal" class="rounded-box bg-accent"></Label>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeStacksVariations {}
