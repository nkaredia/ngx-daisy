import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  ViewEncapsulation,
} from '@angular/core';
import { LucideMapPin } from '@lucide/angular';
import {
  DsyAutocomplete,
  DsyAutocompleteOptionTemplate,
  type DsyAutocompleteOption,
} from '@ngx-daisy/cdk/autocomplete';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';

type AutocompleteExampleValues = Partial<{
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
      | 'minQueryLength'
      | 'placeholder'
      | 'inputClass'
      | 'panelClass'
      | 'emptyText'
  ]: ReturnType<DsyAutocomplete[Key]>;
}>;

@Component({
  selector: 'demo-autocomplete-example',
  standalone: true,
  imports: [DsyAutocomplete, DsyAutocompleteOptionTemplate, DsyFormField, DsyHint, LucideMapPin],
  styleUrl: './autocomplete-example.scss',
  templateUrl: './autocomplete-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class AutocompleteExample {
  readonly values = input<readonly AutocompleteExampleValues[]>([]);
  protected readonly props = computed(() => this.values()[0] ?? {});
  private readonly requestedDestination = computed(() => this.props().value ?? null);
  protected readonly destination = linkedSignal(this.requestedDestination);

  protected readonly destinations: readonly (DsyAutocompleteOption & { region: string })[] = [
    { value: 'Lisbon', region: 'Portugal' },
    { value: 'Portland', region: 'Oregon, United States', disabled: true },
    { value: 'Porto', region: 'Portugal' },
    { value: 'Portsmouth', region: 'United Kingdom' },
    { value: 'Stockholm', region: 'Sweden' },
    { value: 'Vancouver', region: 'British Columbia, Canada' },
    { value: 'Wellington', region: 'New Zealand' },
  ];
  protected readonly destinationRegions = Object.fromEntries(
    this.destinations.map(({ value, region }) => [value, region]),
  );
}
