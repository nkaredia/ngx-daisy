import { DsyDatepicker } from '@ngx-daisy/cdk/datepicker';
import type { Playground } from '../playground/playground.types';
import { DatepickerExample } from './example/datepicker-example';
import { TravelDates } from './example/travel-dates';

export const playground: Playground = {
  components: [{ class: DsyDatepicker /** Generate props during build */ }],
  previews: [DatepickerExample],
  inlinePreviews: [
    { title: 'Set a trip date range', component: TravelDates, showTypescript: true },
  ],
};
