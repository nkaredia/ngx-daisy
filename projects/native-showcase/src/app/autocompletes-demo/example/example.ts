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
  DsyAutocomplete,
  DsyAutocompleteOptionTemplate,
  type DsyAutocompleteOption,
} from '@ngx-daisy/native/autocomplete';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-autocompletes-preview',
  standalone: true,
  imports: [DsyAutocomplete, DsyAutocompleteOptionTemplate],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  styleUrl: './example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeAutocompletesPreview {
  readonly values = input<PlaygroundValues>([]);
  readonly destinations: readonly DsyAutocompleteOption[] = [
    { value: 'Portland', description: 'Oregon, United States' },
    { value: 'Porto', description: 'Portugal' },
    { value: 'Portsmouth', description: 'England, United Kingdom' },
    { value: 'Boston', description: 'Massachusetts, United States' },
    { value: 'Montréal', description: 'Québec, Canada' },
    { value: 'Oslo', description: 'Norway' },
  ];

  private readonly configuredDestination = computed(() => {
    const value = this.setting('value', '');
    return typeof value === 'string' ? value : '';
  });
  readonly destination = linkedSignal(this.configuredDestination);
  readonly location = computed(
    () => this.destinations.find((option) => option.value === this.destination())?.description,
  );

  protected setting(property: string, fallback?: any): any {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? values[property] : fallback;
  }
}
