import { DsyCalendar } from '@ngx-daisy/cdk/calendar';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { WorkshopDay } from './example/workshop-day';
import { CalendarExample } from './example/calendar-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyCalendar /** Generate props during build */ }],
  previews: [CalendarExample],
  inlinePreviews: [{ title: 'Workshop date', component: WorkshopDay, showTypescript: true }],
};
