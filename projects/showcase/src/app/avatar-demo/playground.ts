import { DsyAvatar } from '@ngx-daisy/cdk/avatar';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { AvatarExample } from './example/avatar-example';
import { MemberPresence } from './example/member-presence';
import { MemberProfile } from './example/member-profile';
import { ProjectTeam } from './example/project-team';

export const playground: Playground & {
  readonly inlinePreviews: readonly [
    PlaygroundInlinePreview,
    PlaygroundInlinePreview,
    PlaygroundInlinePreview,
  ];
} = {
  components: [{ class: DsyAvatar /** Generate props during build */ }],
  previews: [AvatarExample],
  inlinePreviews: [
    { title: 'Member without a photo', component: MemberProfile, showTypescript: true },
    { title: 'Teammate presence', component: MemberPresence },
    { title: 'Project team', component: ProjectTeam, showTypescript: true },
  ],
};
