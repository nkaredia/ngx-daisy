import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'aura',
  entryPoint: '@ngx-daisy/cdk/aura',
  summary: 'Emphasize one featured card or control with a decorative border.',
  usage: [
    'Choose one item to emphasize, such as a featured plan or an achievement. Keep its text on an opaque surface and describe the reason it stands out in visible text.',
  ],
  angular: [
    'Import DsyAura and use <dsy-aura> or the dsyAura attribute. Give the wrapper one direct child. Use native content and actions inside that child.',
  ],
  styling: [
    'For a still border, apply animate-none, before:animate-none and after:animate-none to the wrapper. For a glow, set a theme text color on the wrapper and keep the child’s text color explicit.',
  ],
  accessibility: [
    'Aura stops its animations when prefers-reduced-motion is set to reduce. Start with a still border or give people a control to pause persistent motion. Express status and selection with visible text and meaningful markup.',
  ],
  apiNotes: [
    {
      name: 'preset',
      description: 'Chooses gold, silver, rainbow or holographic. Defaults to gold.',
    },
    { name: 'size', description: 'Adjusts border thickness from xs to xl. Defaults to md.' },
    { name: 'dual', description: 'Applies the dual-highlight treatment.' },
    { name: 'glow', description: 'Applies a halo using the wrapper’s current text color.' },
  ],
  files: [
    {
      path: 'aura-example.ts',
      language: 'typescript',
      content: `import { Component } from '@angular/core';
import { DsyAura } from '@ngx-daisy/cdk/aura';

@Component({
  selector: 'app-member-perk',
  imports: [DsyAura],
  template: \`
    <div dsyAura preset="silver" class="animate-none before:animate-none after:animate-none">
      <article class="rounded-box bg-base-100 p-4 text-base-content">
        <h3>Member benefit</h3>
        <p>Free shipping on all orders.</p>
      </article>
    </div>
  \`,
})
export class MemberPerk {}
`,
    },
  ],
} satisfies ComponentDocumentationContent;
