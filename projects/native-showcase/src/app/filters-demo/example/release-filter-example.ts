import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { DsyFilter, type DsyFilterOption } from '@ngx-daisy/native/filter';
import { DsyFormField } from '@ngx-daisy/native/form-field';

@Component({
  selector: 'app-release-filter-example',
  standalone: true,
  imports: [DsyFilter, DsyFormField, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyFormField label="Release status" hint="Clear the filter to show every release.">
      <FlexboxLayout
        dsyFilter
        dsyColor="secondary"
        [options]="options"
        [formField]="release.status"
      ></FlexboxLayout>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeReleaseFilterExample {
  private readonly filters = signal<{ status: string | null }>({ status: null });
  readonly release = form(this.filters);
  readonly options: readonly DsyFilterOption[] = [
    { value: 'planned', label: 'Planned' },
    { value: 'shipped', label: 'Shipped' },
  ];
}
