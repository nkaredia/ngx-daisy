import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyPagination } from '@ngx-daisy/native/pagination';

@Component({
  selector: 'app-paginations-variation',
  standalone: true,
  imports: [DsyPagination],
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <GridLayout
      dsyPagination
      label="Search result pages"
      size="sm"
      [length]="21"
      [pageSize]="5"
    ></GridLayout>
  `,
})
export class NativePaginationVariation {}
