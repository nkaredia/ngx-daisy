import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import {
  DsyAutocomplete,
  DsyAutocompleteOptionTemplate,
  type DsyAutocompleteOption,
} from '@ngx-daisy/native/autocomplete';
import { DsyFormField } from '@ngx-daisy/native/form-field';

@Component({
  selector: 'app-team-autocomplete-example',
  standalone: true,
  imports: [DsyAutocomplete, DsyAutocompleteOptionTemplate, DsyFormField, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout
      dsyFormField
      label="Owning team"
      hint="Enter the team that will triage the request."
    >
      <TextField dsyAutocomplete [formField]="request.team" [options]="teams" [minQueryLength]="0">
        <ng-template dsyAutocompleteOption let-team>
          <GridLayout columns="*,auto">
            <Label [text]="team.value" textWrap="true"></Label>
            <Label col="1" [text]="team.description ?? ''" class="text-sm"></Label>
          </GridLayout>
        </ng-template>
      </TextField>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeTeamAutocompleteExample {
  readonly request = form(signal({ team: '' }));
  readonly teams: readonly DsyAutocompleteOption[] = [
    { value: 'Platform', description: 'Infrastructure' },
    { value: 'Billing', description: 'Accounts' },
    { value: 'Mobile', description: 'Apps' },
  ];
}
