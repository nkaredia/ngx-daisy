import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyAvatar } from '@ngx-daisy/cdk/avatar';

@Component({
  selector: 'demo-avatar-member-profile',
  imports: [DsyAvatar],
  template: `
    <div class="flex min-w-0 items-center gap-3">
      <dsy-avatar placeholder aria-hidden="true" class="shrink-0">
        <div class="size-16 rounded-full bg-primary text-[1.2rem] text-primary-content">AM</div>
      </dsy-avatar>
      <div class="min-w-0 wrap-break-word">
        <p class="font-semibold">Alex Morgan</p>
        <p class="text-sm">Product designer</p>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class MemberProfile {}
