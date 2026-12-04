import { DsyAutocomplete } from '@ngx-daisy/cdk/autocomplete';
import type { Playground } from '../playground/playground.types';
import { AutocompleteExample } from './example/autocomplete-example';
import { RequestCategoryExample } from './example/request-category-example';

export const playground: Playground = {
  components: [{ class: DsyAutocomplete /** Generate props during build */ }],
  previews: [AutocompleteExample],
  inlinePreviews: [
    { title: 'Support request category', component: RequestCategoryExample, showTypescript: true },
  ],
};
