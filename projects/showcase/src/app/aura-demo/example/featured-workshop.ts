import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyAura } from '@ngx-daisy/cdk/aura';

@Component({
  selector: 'demo-featured-workshop',
  imports: [DsyAura],
  template: `
    <dsy-aura preset="gold" size="sm" class="animate-none before:animate-none after:animate-none">
      <article class="rounded-box bg-base-100 p-4 text-base-content">
        <p class="text-sm">Featured workshop</p>
        <h4 class="mt-1 font-semibold">Portraits in natural light</h4>
        <p class="mt-2 text-sm">Practice framing and exposure with window light.</p>
      </article>
    </dsy-aura>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class FeaturedWorkshop {}
