import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyAvatar, DsyAvatarGroup } from '@ngx-daisy/cdk/avatar';

@Component({
  selector: 'demo-avatar-project-team',
  imports: [DsyAvatar, DsyAvatarGroup],
  template: `
    <div class="grid justify-items-center gap-3 text-center">
      <dsy-avatar-group class="-space-x-5" aria-hidden="true">
        <dsy-avatar placeholder>
          <div class="size-16 rounded-full bg-base-300 text-[1.2rem]">AM</div>
        </dsy-avatar>
        <dsy-avatar placeholder>
          <div class="size-16 rounded-full bg-base-300 text-[1.2rem]">TK</div>
        </dsy-avatar>
        <dsy-avatar placeholder>
          <div class="size-16 rounded-full bg-base-300 text-[1.2rem]">SL</div>
        </dsy-avatar>
      </dsy-avatar-group>
      <p class="max-w-64 text-sm text-pretty">Alex Morgan, Taylor Kim, and Sam Lee</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ProjectTeam {}
