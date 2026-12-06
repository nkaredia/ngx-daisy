import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { DsyRating } from '@ngx-daisy/native/rating';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-ratings-preview',
  standalone: true,
  imports: [DsyRating],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeRatingsPreview {
  readonly values = input<PlaygroundValues>([]);
  private readonly initial = computed(() => {
    const value = this.property('value', 4);
    return typeof value === 'number' ? value : null;
  });
  readonly score = linkedSignal(this.initial);

  property(name: string, fallback: unknown): any {
    const values = this.values()[0];
    return values && Object.hasOwn(values, name) ? values[name] : fallback;
  }
}
