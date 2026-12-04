import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'avatar',
  entryPoint: '@ngx-daisy/cdk/avatar',
  summary: 'Identify someone with a photo or initials, and show presence when people need it.',
  usage: [
    'Use a photo when it helps someone recognize a member. Use initials when people have no photo or when the photo fails to load.',
    'Use an avatar group for a compact summary. Include member names nearby, or use a full member list when people need to find or select individuals.',
  ],
  angular: [
    'Project an image or initials inside one sized container. The example clears a failed image URL so Angular can show the initials. Replace the path with your app’s photo URL.',
    'Set placeholder when projecting initials. Bind status to your app’s presence data and show text alongside the avatar when the status matters.',
  ],
  styling: [
    'Size and shape the projected container with utilities such as size-16 and rounded-full. Use the same size for the photo and fallback to keep the row stable.',
    'Use semantic daisyUI colors for initials and utility spacing for the group. Match your app’s CSS class prefixes with the library prefix provider.',
  ],
  accessibility: [
    'Give a photo meaningful alt text when it identifies the person. Use an empty alt and hide duplicate initials from assistive technology when the full name is visible nearby.',
    'Keep names available in text when grouping avatars. Pair presence dots with text such as Online or Offline.',
  ],
  apiNotes: [
    {
      name: 'DsyAvatarGroup',
      description:
        'Projects multiple DsyAvatar instances into a daisyUI group. The app supplies member names and spacing.',
    },
  ],
  files: [
    {
      path: 'member-avatar.ts',
      language: 'typescript',
      content: `import { Component, signal } from '@angular/core';
import { DsyAvatar } from '@ngx-daisy/cdk/avatar';

@Component({
  selector: 'app-member-avatar',
  imports: [DsyAvatar],
  template: \`
    <div class="flex items-center gap-3">
      <dsy-avatar [placeholder]="!photoUrl()" aria-hidden="true">
        <div class="size-16 rounded-full bg-primary text-primary-content">
          @if (photoUrl(); as photo) {
            <img [src]="photo" alt="" width="64" height="64" (error)="photoUrl.set(null)" />
          } @else {
            <span>AM</span>
          }
        </div>
      </dsy-avatar>
      <span>Alex Morgan</span>
    </div>
  \`,
})
export class MemberAvatar {
  readonly photoUrl = signal<string | null>('/assets/alex.jpg');
}
`,
    },
  ],
} satisfies ComponentDocumentationContent;
