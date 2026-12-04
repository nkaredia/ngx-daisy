import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideHouse, LucideList, LucidePanelBottom } from '@lucide/angular';
import { DsyDock, DsyDockItem, DsyDockLabel } from '@ngx-daisy/cdk/dock';

@Component({
  selector: 'demo-destination-dock',
  imports: [
    DsyDock,
    DsyDockItem,
    DsyDockLabel,
    RouterLink,
    RouterLinkActive,
    LucideHouse,
    LucidePanelBottom,
    LucideList,
  ],
  host: { class: 'block w-full max-w-sm' },
  template: `
    <nav dsyDock label="Component shortcuts" class="relative rounded-box border border-base-300">
      <a
        dsyDockItem
        routerLink="/buttons"
        routerLinkActive
        #home="routerLinkActive"
        [active]="home.isActive"
      >
        <svg lucideHouse size="1em" aria-hidden="true"></svg>
        <span dsyDockLabel>Home</span>
      </a>
      <a
        dsyDockItem
        routerLink="/docks"
        routerLinkActive
        #docks="routerLinkActive"
        [active]="docks.isActive"
      >
        <svg lucidePanelBottom size="1em" aria-hidden="true"></svg>
        <span dsyDockLabel>Docks</span>
      </a>
      <a
        dsyDockItem
        routerLink="/menus"
        routerLinkActive
        #menus="routerLinkActive"
        [active]="menus.isActive"
      >
        <svg lucideList size="1em" aria-hidden="true"></svg>
        <span dsyDockLabel>Menus</span>
      </a>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DestinationDock {}
