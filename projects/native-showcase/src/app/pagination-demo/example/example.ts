import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { DsyPagination } from '@ngx-daisy/native/pagination';
import type { DsyButtonSize } from '@ngx-daisy/core/button';

import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-paginations-preview',
  standalone: true,
  imports: [DsyPagination],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativePaginationPreview {
  readonly values = input<PlaygroundValues>([]);
  private readonly startingIndex = computed(() => this.value('pageIndex', 0));
  protected readonly page = linkedSignal(this.startingIndex);
  protected readonly size = computed(() => this.value<DsyButtonSize>('size', 'sm'));
  protected readonly length = computed(() => this.value<number>('length', 47));
  protected readonly pageSize = computed(() => this.value<number>('pageSize', 10));
  protected readonly range = computed(() => {
    const length = Number.isFinite(this.length()) ? Math.max(0, Math.floor(this.length())) : 0;
    const size = Number.isFinite(this.pageSize()) ? Math.max(1, Math.floor(this.pageSize())) : 10;
    const page = Math.max(0, Math.min(Math.ceil(length / size) - 1, Math.floor(this.page()) || 0));
    return length
      ? `Showing invoices ${page * size + 1}–${Math.min((page + 1) * size, length)} of ${length}`
      : 'No invoices';
  });

  protected value<T extends PlaygroundValue>(property: string, fallback: T): T {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? (values[property] as T) : fallback;
  }
}
