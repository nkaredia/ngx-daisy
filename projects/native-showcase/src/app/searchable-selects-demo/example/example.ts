import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import {
  DsySearchableSelect,
  DsySelectOptionTemplate,
  type DsySearchableSelectOption,
} from '@ngx-daisy/native/searchable-select';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-searchable-selects-preview',
  standalone: true,
  imports: [DsySearchableSelect, DsySelectOptionTemplate],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  styleUrl: './example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeSearchableSelectsPreview {
  readonly values = input<PlaygroundValues>([]);
  readonly workspaces: readonly DsySearchableSelectOption[] = [
    { value: 'ops', label: 'Operations Hub', description: 'Release schedules and approvals' },
    { value: 'research', label: 'Research Lab', description: 'Interviews and customer feedback' },
    { value: 'design', label: 'Design Studio', description: 'Prototypes and handoff files' },
    { value: 'docs', label: 'Documentation', description: 'Product guides and support articles' },
    { value: 'analytics', label: 'Analytics Room', description: 'Reporting and launch metrics' },
    { value: 'quality', label: 'Quality Review', description: 'Test plans and open issues' },
    { value: 'product', label: 'Product Planning', description: 'Release scope and roadmaps' },
    { value: 'archive', label: 'Legacy Studio', description: 'Read-only archive', disabled: true },
  ];
  private readonly configuredWorkspace = computed(() => {
    const value = this.setting('value', null);
    return typeof value === 'string' ? value : null;
  });
  readonly workspace = linkedSignal(this.configuredWorkspace);
  readonly workspaceLabel = computed(
    () => this.workspaces.find(({ value }) => value === this.workspace())?.label,
  );

  protected setting(property: string, fallback?: any): any {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? values[property] : fallback;
  }
}
