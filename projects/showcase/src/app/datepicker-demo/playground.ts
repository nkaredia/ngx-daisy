import { DsyDatepicker } from '@ngx-daisy/cdk/datepicker';
import type { Playground } from '../playground/playground.types';
import { DatepickerExample } from './example/datepicker-example';

export const playground: Playground = {
  components: [{ class: DsyDatepicker /** Generate props during build */ }],
  previews: [DatepickerExample],
};
