import {
  DsyMenu,
  DsyMenuItem,
  DsyMenuSubmenu,
  DsyMenuDropdown,
  DsyMenuDropdownToggle,
  DsyMenuTitle,
} from '@ngx-daisy/cdk/menu';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { MenuExample } from './example/menu-example';
import { SectionMenu } from './example/section-menu';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyMenu /** Generate props during build */ },
    { class: DsyMenuItem /** Generate props during build */ },
    { class: DsyMenuSubmenu /** Generate props during build */ },
    { class: DsyMenuDropdown /** Generate props during build */ },
    { class: DsyMenuDropdownToggle /** Generate props during build */ },
    { class: DsyMenuTitle /** Generate props during build */ },
  ],
  previews: [MenuExample],
  inlinePreviews: [{ title: 'Component sections', component: SectionMenu, showTypescript: true }],
};
