import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  contentChildren,
  inject,
  input,
} from '@angular/core';
import type { DsyButtonColor } from '@ngx-daisy/core/button';
import { DsyControlIcon } from '@ngx-daisy/native/control-icon';
import { Circle, CircleCheck, CircleDot } from 'lucide';

export type DsyTimelineOrientation = 'horizontal' | 'vertical';
export type DsyTimelineState = 'upcoming' | 'current' | 'complete';

const stateIcons = { upcoming: Circle, current: CircleDot, complete: CircleCheck };
const stateNames = { upcoming: 'Upcoming', current: 'Current', complete: 'Complete' };

@Component({
  selector: 'StackLayout[dsyTimeline]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-timeline', '[orientation]': 'orientation()' },
})
export class DsyTimeline {
  readonly orientation = input<DsyTimelineOrientation>('horizontal');
  readonly items = contentChildren(DsyTimelineItem, { descendants: false });
}

/** A milestone with an optional title/time and projected supporting views. */
@Component({
  selector: 'GridLayout[dsyTimelineItem]',
  standalone: true,
  imports: [DsyControlIcon],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './timeline.html',
  styleUrl: './timeline.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-timeline-item',
    '[class.dsy-native-timeline-item-vertical]': 'vertical()',
  },
})
export class DsyTimelineItem {
  readonly title = input('');
  readonly time = input('');
  readonly state = input<DsyTimelineState>('upcoming');
  readonly label = input('');
  readonly stateLabel = input('');
  readonly color = input<DsyButtonColor>(undefined, { alias: 'dsyColor' });
  readonly markerClass = input('');
  readonly bodyClass = input('');
  private readonly timeline = inject(DsyTimeline, { optional: true, skipSelf: true });
  private readonly index = computed(() => this.timeline?.items().indexOf(this) ?? -1);
  protected readonly vertical = computed(() => this.timeline?.orientation() !== 'horizontal');
  protected readonly hasPrevious = computed(() => this.index() > 0);
  protected readonly hasNext = computed(
    () => this.index() >= 0 && this.index() < (this.timeline?.items().length ?? 0) - 1,
  );
  protected readonly icon = computed(() => stateIcons[this.state()]);
  protected readonly name = computed(
    () =>
      this.label() ||
      [this.title(), this.time(), this.stateLabel() || stateNames[this.state()]]
        .filter(Boolean)
        .join(', '),
  );
  protected readonly markerClasses = computed(() => {
    const state = this.state();
    const color =
      this.color() ??
      (state === 'complete' ? 'success' : state === 'current' ? 'primary' : undefined);
    return [color ? `dsy-native-timeline-marker-${color}` : '', this.markerClass()]
      .filter(Boolean)
      .join(' ');
  });
}
