import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DsyFooter, DsyFooterTitle } from '@ngx-daisy/cdk/footer';

@Component({
  selector: 'demo-resource-footer-example',
  imports: [DsyFooter, DsyFooterTitle, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <footer dsyFooter class="bg-base-200 rounded-box w-full gap-4 p-5">
      <div>
        <p class="text-base font-semibold">ngx-daisy</p>
        <p>Angular components for everyday interfaces.</p>
      </div>
      <nav aria-label="Component resources">
        <p dsyFooterTitle>Resources</p>
        <a routerLink="/buttons" class="link">Button examples</a>
        <a routerLink="/form-fields" class="link">Form field examples</a>
      </nav>
    </footer>
  `,
})
export class ResourceFooterExample {}
