import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DsyNavbar, DsyNavbarEnd, DsyNavbarStart } from '@ngx-daisy/cdk/navbar';

@Component({
  selector: 'demo-guide-navbar',
  imports: [DsyNavbar, DsyNavbarStart, DsyNavbarEnd, RouterLink],
  host: { class: 'block w-full' },
  template: `
    <nav dsyNavbar label="Component guide" class="gap-4 rounded-box bg-base-200 px-3">
      <div dsyNavbarStart>
        <a class="link link-hover font-semibold" routerLink="/buttons">Studio</a>
      </div>
      <div dsyNavbarEnd>
        <a class="link" routerLink="/cards">Explore cards</a>
      </div>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class GuideNavbar {}
