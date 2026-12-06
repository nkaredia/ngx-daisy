import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { DsyBreadcrumbItem, DsyBreadcrumbs } from '@ngx-daisy/native/breadcrumbs';

@Component({
  selector: 'app-breadcrumbs-variations',
  standalone: true,
  imports: [DsyBreadcrumbs, DsyBreadcrumbItem],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <ScrollView dsyBreadcrumbs label="Library trail">
      <GridLayout
        dsyBreadcrumbItem
        text="Library"
        [current]="place() === 'Library'"
        (pressed)="place.set('Library')"
      ></GridLayout>
      @if (place() === 'Workflows') {
        <GridLayout dsyBreadcrumbItem text="Workflows" current></GridLayout>
      }
    </ScrollView>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeBreadcrumbsVariations {
  protected readonly place = signal('Workflows');
}
