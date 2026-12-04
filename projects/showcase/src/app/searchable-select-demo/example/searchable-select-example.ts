import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  ViewEncapsulation,
} from '@angular/core';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import {
  DsySearchableSelect,
  type DsySearchableSelectOption,
} from '@ngx-daisy/cdk/searchable-select';

type SearchableSelectExampleValues = Partial<{
  [
    Key in
      | 'value'
      | 'hidden'
      | 'disabled'
      | 'readonly'
      | 'required'
      | 'invalid'
      | 'touched'
      | 'dirty'
      | 'pending'
      | 'name'
      | 'id'
      | 'ariaLabel'
      | 'ariaLabelledBy'
      | 'ariaDescribedBy'
      | 'placeholder'
      | 'inputClass'
      | 'panelClass'
      | 'emptyText'
  ]: ReturnType<DsySearchableSelect[Key]>;
}>;

@Component({
  selector: 'demo-searchable-select-example',
  standalone: true,
  imports: [DsySearchableSelect, DsyFormField, DsyHint],
  templateUrl: './searchable-select-example.html',
  styleUrl: './searchable-select-example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class SearchableSelectExample {
  readonly values = input<readonly SearchableSelectExampleValues[]>([]);
  protected readonly props = computed(() => this.values()[0] ?? {});
  private readonly requestedWorkspace = computed(() => this.props().value ?? null);
  protected readonly workspaceId = linkedSignal(this.requestedWorkspace);

  protected readonly workspaces: readonly DsySearchableSelectOption[] = [
    { value: 'ws-studio-core', label: 'Studio Core' },
    { value: 'ws-studio-design', label: 'Studio Design', disabled: true },
    { value: 'ws-studio-research', label: 'Studio Research' },
    { value: 'ws-studio-support', label: 'Studio Support' },
    { value: 'ws-client-services', label: 'Client Services' },
    { value: 'ws-operations', label: 'Operations' },
  ];

  protected readonly workspaceLabel = computed(
    () =>
      this.workspaces.find(({ value }) => value === this.workspaceId())?.label ?? 'None selected',
  );
}
