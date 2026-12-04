import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyJoin, DsyJoinItem } from '@ngx-daisy/cdk/join';

@Component({
  selector: 'demo-task-filter-example',
  imports: [DsyButton, DsyJoin, DsyJoinItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="grid justify-items-start gap-3">
      <p class="font-semibold">Project tasks</p>
      <dsy-join role="group" aria-label="Filter project tasks">
        <button
          dsyButton
          dsyJoinItem
          type="button"
          [active]="filter() === 'all'"
          [attr.aria-pressed]="filter() === 'all'"
          (click)="filter.set('all')"
        >
          All
        </button>
        <button
          dsyButton
          dsyJoinItem
          type="button"
          [active]="filter() === 'open'"
          [attr.aria-pressed]="filter() === 'open'"
          (click)="filter.set('open')"
        >
          Open
        </button>
      </dsy-join>
      <p class="text-sm" role="status">{{ filter() === 'all' ? '12 tasks' : '4 open tasks' }}</p>
    </div>
  `,
})
export class TaskFilterExample {
  readonly filter = signal<'all' | 'open'>('all');
}
