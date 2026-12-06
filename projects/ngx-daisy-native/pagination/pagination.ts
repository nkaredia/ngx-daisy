import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  model,
  numberAttribute,
  output,
} from '@angular/core';
import { ChevronLeft, ChevronRight } from 'lucide';
import type { DsyButtonSize } from '@ngx-daisy/core/button';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyButtonIcon } from '@ngx-daisy/native/control-icon';

export interface DsyPageEvent {
  readonly pageIndex: number;
  readonly previousPageIndex: number;
  readonly pageSize: number;
  readonly length: number;
}

@Component({
  selector: 'GridLayout[dsyPagination]',
  standalone: true,
  imports: [DsyButton, DsyButtonIcon],
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-pagination',
    columns: 'auto, *, auto',
    '[accessibilityLabel]': 'label()',
  },
  templateUrl: './pagination.html',
  styleUrl: './pagination.scss',
})
export class DsyPagination {
  readonly pageIndex = model(0);
  readonly pageSize = input(10, { transform: numberAttribute });
  readonly length = input(0, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly size = input<DsyButtonSize>('md');
  readonly label = input('Pagination');
  readonly previousLabel = input('Previous page');
  readonly nextLabel = input('Next page');
  readonly pageLabel = input('Page');
  readonly ofLabel = input('of');
  readonly pageChange = output<DsyPageEvent>();

  protected readonly previousIcon = ChevronLeft;
  protected readonly nextIcon = ChevronRight;
  private readonly safeSize = computed(() =>
    Number.isFinite(this.pageSize()) ? Math.max(1, Math.floor(this.pageSize())) : 10,
  );
  private readonly safeLength = computed(() =>
    Number.isFinite(this.length()) ? Math.max(0, Math.floor(this.length())) : 0,
  );
  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.safeLength() / this.safeSize())),
  );
  protected readonly index = computed(() => this.clamp(this.pageIndex()));

  go(index: number): void {
    const previous = this.index();
    const next = this.clamp(index);
    if (this.disabled() || !Number.isFinite(index) || next === previous) return;
    this.pageIndex.set(next);
    this.pageChange.emit({
      pageIndex: next,
      previousPageIndex: previous,
      pageSize: this.safeSize(),
      length: this.safeLength(),
    });
  }

  private clamp(value: number): number {
    return Math.max(0, Math.min(this.pageCount() - 1, Math.floor(value) || 0));
  }
}
