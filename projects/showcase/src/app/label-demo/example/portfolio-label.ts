import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyNativeLabel } from '@ngx-daisy/cdk/label';

@Component({
  selector: 'demo-portfolio-label',
  imports: [DsyInput, DsyNativeLabel],
  host: { class: 'block w-full max-w-sm' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="grid gap-2">
      <label dsyLabel for="portfolio-url">Portfolio website</label>
      <input
        id="portfolio-url"
        dsyInput
        class="w-full"
        type="url"
        name="portfolio"
        autocomplete="url"
        placeholder="https://example.com"
      />
    </div>
  `,
})
export class PortfolioLabel {}
