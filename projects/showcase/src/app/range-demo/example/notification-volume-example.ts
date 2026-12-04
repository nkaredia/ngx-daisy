import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField, max, min } from '@angular/forms/signals';
import { DsyRange } from '@ngx-daisy/cdk/range';

@Component({
  selector: 'demo-notification-volume-example',
  imports: [FormField, DsyRange],
  host: { class: 'block min-w-0 w-full max-w-sm' },
  template: `
    <label for="starter-notification-volume" class="font-semibold">Notification volume</label>
    <div class="flex flex-wrap items-center gap-3">
      <input
        id="starter-notification-volume"
        dsyRange
        type="range"
        step="5"
        [formField]="fields.volume"
      />
      <output for="starter-notification-volume">{{ preferences().volume }}%</output>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NotificationVolumeExample {
  protected readonly preferences = signal({ volume: 35 });
  protected readonly fields = form(this.preferences, (path) => {
    min(path.volume, 0);
    max(path.volume, 100);
  });
}
