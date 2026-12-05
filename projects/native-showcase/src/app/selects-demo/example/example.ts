import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { MapPin } from 'lucide';
import { DsyIcon } from '@ngx-daisy/native/icon';
import { DsySelect, DsySelectOptionTemplate, type DsySelectOption } from '@ngx-daisy/native/select';
import { lucideArtwork } from '../../icons/svg-artwork';
import type { PlaygroundValues } from '../../playground/types';
@Component({
  selector: 'app-selects-preview',
  standalone: true,
  imports: [DsySelect, DsySelectOptionTemplate, DsyIcon],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeSelectsPreview {
  readonly values = input<PlaygroundValues>([]);
  private readonly configuredValue = computed(() => {
    const value = this.value('value', 'us');
    return typeof value === 'string' ? value : '';
  });
  readonly selection = linkedSignal(this.configuredValue);
  readonly destinationIcon = lucideArtwork(MapPin);
  readonly options: readonly DsySelectOption[] = [
    { value: 'us', label: 'United States', description: 'Delivery in 3–5 business days' },
    { value: 'ca', label: 'Canada', description: 'Delivery in 5–7 business days' },
    { value: 'gb', label: 'United Kingdom', description: 'Delivery coming soon', disabled: true },
  ];
  readonly summary = computed(() => {
    const option = this.options.find((destination) => destination.value === this.selection());
    return option ? option.description : 'Choose a country to see the delivery estimate.';
  });

  value(property: string, fallback?: any): any {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? values[property] : fallback;
  }
}
