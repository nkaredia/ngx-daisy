import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { DsyPagination } from '@ngx-daisy/cdk/pagination';

@Component({
  selector: 'demo-release-note-pages',
  standalone: true,
  imports: [DsyPagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'block w-full max-w-sm' },
  template: `
    <ul aria-label="Release notes" class="divide-y divide-base-300">
      @for (release of visibleReleases(); track release) {
        <li class="py-2 text-sm">{{ release }}</li>
      }
    </ul>
    <p class="my-2 text-sm" aria-live="polite">
      Showing {{ offset() + 1 }}–{{ offset() + visibleReleases().length }} of {{ releases.length }}
      releases
    </p>
    <dsy-pagination
      [(pageIndex)]="pageIndex"
      [length]="releases.length"
      [pageSize]="pageSize"
      label="Release note pages"
      size="sm"
    />
  `,
})
export class ReleaseNotePages {
  readonly releases = [
    '2.6 · Share a workspace',
    '2.5 · Pin recent projects',
    '2.4 · Export activity',
    '2.3 · Save a filter',
    '2.2 · Add team roles',
    '2.1 · Search project files',
  ];
  readonly pageSize = 2;
  readonly pageIndex = signal(0);
  readonly offset = computed(() => this.pageIndex() * this.pageSize);
  readonly visibleReleases = computed(() =>
    this.releases.slice(this.offset(), this.offset() + this.pageSize),
  );
}
