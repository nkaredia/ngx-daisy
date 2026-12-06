import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  signal,
} from '@angular/core';
import { DsyBreadcrumbItem, DsyBreadcrumbs } from '@ngx-daisy/native/breadcrumbs';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-breadcrumbs-preview',
  standalone: true,
  imports: [DsyBreadcrumbs, DsyBreadcrumbItem],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeBreadcrumbsPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly destination = signal('Invoices');
  private readonly trail = ['Workspaces', 'Redwood Studio', 'Invoices'];
  protected readonly visibleTrail = computed(() =>
    this.trail.slice(0, this.trail.indexOf(this.destination()) + 1),
  );

  protected label(): string {
    const value = this.values()[0]?.['label'];
    return typeof value === 'string' ? value : 'Workspace trail';
  }

  protected listClass(): string {
    const value = this.values()[0]?.['listClass'];
    return typeof value === 'string' ? value : '';
  }
}
