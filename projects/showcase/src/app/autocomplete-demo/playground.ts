import { DsyAutocomplete } from '@ngx-daisy/cdk/autocomplete';
import type { Playground } from '../playground/playground.types';
import { AutocompleteExample } from './example/autocomplete-example';
import { CustomOptionsExample } from './example/custom-options-example';
import { RequestCategoryExample } from './example/request-category-example';
import { VisitTimeExample } from './example/visit-time-example';

export const playground: Playground = {
  components: [{ class: DsyAutocomplete /** Generate props during build */ }],
  previews: [AutocompleteExample],
  inlinePreviews: [
    { title: 'Pick a time', component: VisitTimeExample, showTypescript: true },
    { title: 'Custom option template', component: CustomOptionsExample, showTypescript: true },
    { title: 'Support request category', component: RequestCategoryExample, showTypescript: true },
  ],
};
