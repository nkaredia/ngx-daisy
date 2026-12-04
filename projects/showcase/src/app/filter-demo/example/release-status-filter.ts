import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { DsyFilter } from '@ngx-daisy/cdk/filter';

@Component({
  selector: 'demo-release-status-filter',
  imports: [DsyFilter],
  host: { class: 'block w-full max-w-sm' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="grid gap-3">
      <dsy-filter aria-label="Release status" [options]="options" [(value)]="status" size="sm" />
      <p class="text-sm" role="status">{{ visibleReleases().length }} releases shown</p>
      <ul class="list-disc ps-5 text-sm">
        @for (release of visibleReleases(); track release.title) {
          <li>{{ release.title }}</li>
        }
      </ul>
    </div>
  `,
})
export class ReleaseStatusFilter {
  protected readonly status = signal<string | null>(null);
  protected readonly options = [
    { value: 'planned', label: 'Planned' },
    { value: 'shipped', label: 'Shipped' },
  ];
  private readonly releases = [
    { title: 'Export activity', status: 'planned' },
    { title: 'Team shortcuts', status: 'shipped' },
    { title: 'Saved filters', status: 'shipped' },
  ];
  protected readonly visibleReleases = computed(() => {
    const status = this.status();
    return status ? this.releases.filter((release) => release.status === status) : this.releases;
  });
}
