import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyCheckbox } from '@ngx-daisy/cdk/checkbox';

@Component({
  selector: 'demo-release-notifications',
  imports: [DsyCheckbox, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <fieldset class="grid gap-3">
      <legend class="mb-2 font-semibold">Email notifications</legend>
      <label class="flex items-center gap-2">
        <input dsyCheckbox type="checkbox" [formField]="fields.releaseNotes" />
        Release notes
      </label>
      <label class="flex items-center gap-2">
        <input dsyCheckbox type="checkbox" [formField]="fields.serviceUpdates" />
        Service updates
      </label>
      <p class="text-sm" role="status">{{ selectionCount() }} selected</p>
    </fieldset>
  `,
})
export class ReleaseNotifications {
  private readonly preferences = signal({ releaseNotes: false, serviceUpdates: true });
  protected readonly fields = form(this.preferences);
  protected readonly selectionCount = computed(
    () => Object.values(this.preferences()).filter(Boolean).length,
  );
}
