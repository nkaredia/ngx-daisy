import { DsyAutocomplete } from '@ngx-daisy/native/autocomplete';
import { NativeAutocompletesPreview } from './example/example';
import { NativeTeamAutocompleteExample } from './example/team-autocomplete-example';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ label: 'Destination', placeholder: 'Type a city name' }],
  components: [{ class: DsyAutocomplete /** Generate props during build */ }],
  previews: [NativeAutocompletesPreview],
  inlinePreviews: [{ title: 'Assign a team', component: NativeTeamAutocompleteExample }],
};
