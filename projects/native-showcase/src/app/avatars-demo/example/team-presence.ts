import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyAvatar, DsyAvatarGroup, DsyAvatarStatusSlot } from '@ngx-daisy/native/avatar';

@Component({
  selector: 'app-team-avatar-example',
  standalone: true,
  imports: [DsyAvatar, DsyAvatarGroup, DsyAvatarStatusSlot],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <FlexboxLayout dsyAvatarGroup [overlap]="9">
      <GridLayout dsyAvatar label="Alex Morgan" dsyColor="primary" status="online">
        <Label
          text="AM"
          class="font-bold"
          horizontalAlignment="center"
          verticalAlignment="middle"
        ></Label>
      </GridLayout>
      <GridLayout
        dsyAvatar
        label="Sam Rivera"
        initials="SR"
        dsyColor="secondary"
        statusLabel="Away"
      >
        <GridLayout dsyAvatarStatus class="w-3 h-3 bg-warning rounded-full" />
      </GridLayout>
      <GridLayout dsyAvatar label="Casey Chen" initials="CC" dsyColor="accent" />
    </FlexboxLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeTeamPresenceExample {}
