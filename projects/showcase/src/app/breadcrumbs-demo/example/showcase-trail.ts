import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DsyBreadcrumbs } from '@ngx-daisy/cdk/breadcrumbs';

@Component({
  selector: 'demo-showcase-trail',
  imports: [DsyBreadcrumbs, RouterLink],
  template: `
    <nav dsyBreadcrumbs label="Component location">
      <li><a routerLink="/buttons">Components</a></li>
      <li aria-current="page">Breadcrumbs</li>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ShowcaseTrail {}
