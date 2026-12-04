import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyAutocomplete, DsyAutocompleteOptionTemplate } from '@ngx-daisy/cdk/autocomplete';
import { DsyFormField } from '@ngx-daisy/cdk/form-field';

@Component({
  selector: 'demo-autocomplete-custom-options-example',
  imports: [DsyAutocomplete, DsyAutocompleteOptionTemplate, DsyFormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'block w-full max-w-xs' },
  template: `
    <dsy-form-field label="Project">
      <dsy-autocomplete [options]="projects" [minQueryLength]="0" placeholder="Find a project">
        <ng-template dsyAutocompleteOption let-option let-active="active">
          <span class="block" [class.font-semibold]="active">{{ option.value }}</span>
          <small class="block text-sm">{{ projectTeams[option.value] }}</small>
        </ng-template>
      </dsy-autocomplete>
    </dsy-form-field>
  `,
})
export class CustomOptionsExample {
  protected readonly projectTeams: Readonly<Record<string, string>> = {
    'Workspace setup': 'Platform',
    'App redesign': 'Design',
    'Incident review': 'Operations',
  };
  protected readonly projects = Object.keys(this.projectTeams).map((value) => ({ value }));
}
