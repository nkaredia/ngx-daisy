import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { DsyMenu, DsyMenuItem, DsyMenuTitle } from '@ngx-daisy/cdk/menu';

@Component({
  selector: 'demo-section-menu',
  imports: [DsyMenu, DsyMenuItem, DsyMenuTitle, RouterLink, RouterLinkActive],
  template: `
    <nav aria-label="Navigation components">
      <ul dsyMenu class="rounded-box bg-base-200">
        <li dsyMenuTitle>Component guide</li>
        <li><a dsyMenuItem routerLink="/breadcrumbs">Breadcrumbs</a></li>
        <li>
          <a
            dsyMenuItem
            routerLink="/menus"
            routerLinkActive
            #menusPage="routerLinkActive"
            [active]="menusPage.isActive"
            >Menus</a
          >
        </li>
        <li><a dsyMenuItem routerLink="/tabs">Tabs</a></li>
      </ul>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class SectionMenu {}
