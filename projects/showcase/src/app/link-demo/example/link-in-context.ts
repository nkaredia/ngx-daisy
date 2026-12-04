import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DsyLink } from '@ngx-daisy/cdk/link';

@Component({
  selector: 'demo-link-in-context',
  imports: [DsyLink, RouterLink],
  template: `
    <p>
      Reporting on several projects?
      <a dsyLink routerLink="/tables">Browse table examples</a> to compare rows and columns.
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class LinkInContext {}
