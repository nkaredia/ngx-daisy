import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyAvatar } from '@ngx-daisy/cdk/avatar';

@Component({
  selector: 'demo-avatar-member-presence',
  imports: [DsyAvatar],
  template: `
    <ul class="flex flex-wrap justify-center gap-x-8 gap-y-4">
      <li class="flex min-w-0 items-center gap-3">
        <dsy-avatar status="online" placeholder aria-hidden="true" class="shrink-0">
          <div class="size-16 rounded-full bg-primary text-[1.2rem] text-primary-content">AM</div>
        </dsy-avatar>
        <div class="min-w-0 wrap-break-word">
          <p class="font-semibold">Alex Morgan</p>
          <p class="text-sm">Online</p>
        </div>
      </li>
      <li class="flex min-w-0 items-center gap-3">
        <dsy-avatar status="offline" placeholder aria-hidden="true" class="shrink-0">
          <div class="size-16 rounded-xl bg-neutral text-[1.2rem] text-neutral-content">TK</div>
        </dsy-avatar>
        <div class="min-w-0 wrap-break-word">
          <p class="font-semibold">Taylor Kim</p>
          <p class="text-sm">Offline</p>
        </div>
      </li>
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class MemberPresence {}
