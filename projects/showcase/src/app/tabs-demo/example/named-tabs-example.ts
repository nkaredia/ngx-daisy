import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { DsyTabs, DsyTab, DsyTabPanel } from '@ngx-daisy/cdk/tabs';
import { DsyInput } from '@ngx-daisy/cdk/input';

@Component({
  selector: 'demo-named-tabs-example',
  standalone: true,
  imports: [DsyTabs, DsyTab, DsyTabPanel, DsyInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <section class="w-full max-w-lg space-y-4" aria-label="Account preferences">
      <div>
        <h4 class="font-semibold">Account preferences</h4>
        <p class="mt-1 text-sm">Your draft stays here while you review your plan.</p>
      </div>
      <dsy-tabs variant="lift" label="Account settings" [(selectedValue)]="selected">
        <button dsyTab value="profile">Profile</button>
        <button dsyTab value="billing">Billing</button>
        <section dsyTabPanel value="profile" class="p-5">
          <label class="block space-y-2"
            ><span class="text-sm font-medium">Display name</span
            ><input
              dsyInput
              class="w-full"
              [value]="name()"
              (input)="name.set($event.target.value)"
              autocomplete="name"
          /></label>
          <p class="mt-3 text-sm">Changes stay in this draft until you save your account.</p>
        </section>
        <section dsyTabPanel value="billing" class="p-5">
          <h4 class="font-semibold">Studio plan</h4>
          <p class="mt-2 text-sm">Your plan includes 5 team members and shared workspaces.</p>
          <p class="mt-3 text-sm">Return to Profile to continue editing your name.</p>
        </section>
      </dsy-tabs>
    </section>
  `,
})
export class NamedTabsExample {
  readonly selected = signal<string | undefined>('profile');
  readonly name = signal('Alex Morgan');
}
