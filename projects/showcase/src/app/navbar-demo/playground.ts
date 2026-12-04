import { DsyNavbar, DsyNavbarStart, DsyNavbarCenter, DsyNavbarEnd } from '@ngx-daisy/cdk/navbar';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { GuideNavbar } from './example/guide-navbar';
import { NavbarExample } from './example/navbar-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyNavbar /** Generate props during build */ },
    { class: DsyNavbarStart /** Generate props during build */ },
    { class: DsyNavbarCenter /** Generate props during build */ },
    { class: DsyNavbarEnd /** Generate props during build */ },
  ],
  previews: [NavbarExample],
  inlinePreviews: [{ title: 'Studio navigation', component: GuideNavbar, showTypescript: true }],
};
