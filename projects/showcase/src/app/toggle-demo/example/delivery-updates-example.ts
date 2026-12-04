import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyToggle } from '@ngx-daisy/cdk/toggle';

@Component({
  selector: 'demo-delivery-updates-example',
  imports: [FormField, DsyToggle],
  host: { class: 'block min-w-0 w-full max-w-sm' },
  template: `
    <label class="flex flex-wrap items-center gap-3 font-semibold">
      <input dsyToggle type="checkbox" [formField]="fields.updates" />
      Delivery updates
    </label>
    <p class="mt-3 text-sm">
      {{ preferences().updates ? 'You’ll receive delivery updates.' : 'Delivery updates are off.' }}
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DeliveryUpdatesExample {
  protected readonly preferences = signal({ updates: true });
  protected readonly fields = form(this.preferences);
}
