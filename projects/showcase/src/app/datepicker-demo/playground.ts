import { DsyDatepicker } from '@ngx-daisy/cdk/datepicker';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { DatepickerExample } from './example/datepicker-example';
import { TravelDates } from './example/travel-dates';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyDatepicker /** Generate props during build */ }],
  previews: [DatepickerExample],
  inlinePreviews: [
    { title: 'Set a trip date range', component: TravelDates, showTypescript: true },
  ],
};
