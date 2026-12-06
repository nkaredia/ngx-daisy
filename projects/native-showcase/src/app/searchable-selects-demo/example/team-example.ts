import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { DsyFormField } from '@ngx-daisy/native/form-field';
import {
  DsySearchableSelect,
  type DsySearchableSelectOption,
} from '@ngx-daisy/native/searchable-select';

@Component({
  selector: 'app-team-select-example',
  standalone: true,
  imports: [DsyFormField, DsySearchableSelect, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <StackLayout dsyFormField label="Responsible team" hint="Choose who receives the handoff.">
      <GridLayout
        dsySearchableSelect
        [formField]="fields.team"
        [options]="teams"
        placeholder="Choose a team"
        searchLabel="Search teams"
      />
    </StackLayout>
  `,
})
export class NativeTeamSearchableSelectExample {
  readonly teams: readonly DsySearchableSelectOption[] = [
    { value: 'fulfillment', label: 'Fulfillment' },
    { value: 'planning', label: 'Planning' },
    { value: 'support', label: 'Customer Support' },
  ];
  readonly handoff = signal<{ team: string | null }>({ team: null });
  readonly fields = form(this.handoff, ({ team }) => {
    required(team, { message: 'Choose the team that should receive this handoff.' });
  });
}
