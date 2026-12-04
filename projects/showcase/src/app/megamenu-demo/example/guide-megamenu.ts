import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DsyMegamenu, DsyMegamenuItem } from '@ngx-daisy/cdk/megamenu';

@Component({
  selector: 'demo-guide-megamenu',
  imports: [DsyMegamenu, DsyMegamenuItem, RouterLink],
  template: `
    <dsy-megamenu label="Component guide" width="auto">
      <ng-template dsyMegamenuItem="Build">
        <p class="mb-2 font-semibold">Build an interface</p>
        <ul class="grid gap-2">
          <li><a class="link" routerLink="/buttons">Buttons</a></li>
          <li><a class="link" routerLink="/inputs">Form controls</a></li>
        </ul>
      </ng-template>
      <ng-template dsyMegamenuItem="Browse">
        <p class="mb-2 font-semibold">Browse examples</p>
        <ul class="grid gap-2">
          <li><a class="link" routerLink="/cards">Cards</a></li>
          <li><a class="link" routerLink="/tables">Tables</a></li>
        </ul>
      </ng-template>
    </dsy-megamenu>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class GuideMegamenu {}
