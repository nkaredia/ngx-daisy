import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyTextRotate } from '@ngx-daisy/cdk/text-rotate';

@Component({
  selector: 'demo-weekly-focus',
  imports: [DsyButton, DsyTextRotate],
  template: `
    <p class="text-lg font-semibold">
      Make time for
      <dsy-text-rotate
        [items]="['reading', 'writing', 'planning']"
        [running]="playing()"
        label="reading, writing and planning"
      />.
    </p>
    <button
      dsyButton
      type="button"
      size="sm"
      variant="outline"
      class="mt-3 motion-reduce:hidden"
      (click)="playing.set(!playing())"
    >
      {{ playing() ? 'Pause animation' : 'Play animation' }}
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class WeeklyFocus {
  protected readonly playing = signal(false);
}
