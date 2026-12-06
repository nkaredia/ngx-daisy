import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyTimeline, DsyTimelineItem } from '@ngx-daisy/native/timeline';

@Component({
  selector: 'app-timelines-variations',
  standalone: true,
  imports: [DsyTimeline, DsyTimelineItem],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyTimeline orientation="horizontal">
      <GridLayout dsyTimelineItem title="Draft" state="complete"></GridLayout>
      <GridLayout dsyTimelineItem title="Review" state="current"></GridLayout>
      <GridLayout dsyTimelineItem title="Publish"></GridLayout>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeTimelinesVariations {}
