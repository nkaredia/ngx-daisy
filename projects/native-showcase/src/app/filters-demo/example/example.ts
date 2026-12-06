import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { DsyFilter, type DsyFilterOption } from '@ngx-daisy/native/filter';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-filters-preview',
  standalone: true,
  imports: [DsyFilter],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  styleUrl: './example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeFiltersPreview {
  readonly values = input<PlaygroundValues>([]);
  readonly options: readonly DsyFilterOption[] = [
    { value: 'active', label: 'Active' },
    { value: 'review', label: 'In review' },
    { value: 'archived', label: 'Archived' },
  ];
  private readonly projects = [
    { name: 'Mobile onboarding', status: 'active', label: 'Active' },
    { name: 'Billing redesign', status: 'review', label: 'In review' },
    { name: 'Partner dashboard', status: 'archived', label: 'Archived' },
  ];
  private readonly configuredStatus = computed(() => {
    const value = this.setting('value', null);
    return typeof value === 'string' ? value : null;
  });
  readonly status = linkedSignal(this.configuredStatus);
  readonly visibleProjects = computed(() => {
    const status = this.status();
    return status === null
      ? this.projects
      : this.projects.filter((project) => project.status === status);
  });

  protected setting(property: string, fallback?: any): any {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? values[property] : fallback;
  }
}
