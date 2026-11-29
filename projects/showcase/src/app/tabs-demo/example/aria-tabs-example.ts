import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import {
  DsyAriaTabs,
  DsyAriaTabList,
  DsyAriaTab,
  DsyAriaTabPanel,
  DsyAriaTabContent,
} from '@ngx-daisy/cdk/tabs';
import { DsyInput } from '@ngx-daisy/cdk/input';

@Component({
  selector: 'demo-aria-tabs-example',
  standalone: true,
  imports: [DsyAriaTabs, DsyAriaTabList, DsyAriaTab, DsyAriaTabPanel, DsyAriaTabContent, DsyInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <section class="w-full max-w-lg space-y-4" aria-label="Account preferences">
      <div>
        <h4 class="font-semibold">Account preferences</h4>
        <p class="mt-1 text-sm">Your draft stays here while you review your plan.</p>
      </div>
      <dsy-aria-tabs variant="lift">
        <div
          dsyAriaTabList
          [(selectedTab)]="selected"
          selectionMode="follow"
          [softDisabled]="false"
          aria-label="Account settings"
        >
          <button dsyAriaTab value="profile">Profile</button>
          <button dsyAriaTab value="billing">Billing</button>
        </div>
        <section dsyAriaTabPanel value="profile" [preserveContent]="true" class="p-5">
          <ng-template dsyAriaTabContent>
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
          </ng-template>
        </section>
        <section dsyAriaTabPanel value="billing" [preserveContent]="true" class="p-5">
          <ng-template dsyAriaTabContent
            ><h4 class="font-semibold">Studio plan</h4>
            <p class="mt-2 text-sm">Your plan includes 5 team members and shared workspaces.</p>
            <p class="mt-3 text-sm">
              Return to Profile to continue editing your name.
            </p></ng-template
          >
        </section>
      </dsy-aria-tabs>
    </section>
  `,
})
export class AriaTabsExample {
  readonly selected = signal<string | undefined>('profile');
  readonly name = signal('Alex Morgan');
}
