import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyHero, DsyHeroContent } from '@ngx-daisy/cdk/hero';

@Component({
  selector: 'demo-coastal-escape-hero',
  imports: [DsyHero, DsyHeroContent, DsyButton, RouterLink],
  host: { class: 'block w-full' },
  template: `
    <dsy-hero class="rounded-box border border-base-300 bg-base-100">
      <dsy-hero-content class="flex-col items-start">
        <img
          src="/display/coast.svg"
          width="960"
          height="540"
          alt=""
          class="aspect-video w-full max-w-xs rounded-box object-cover"
        />
        <div class="grid justify-items-start gap-3">
          <h4 class="text-lg font-semibold">Plan a coastal escape</h4>
          <p class="text-sm">Find a weekend stay near quiet beaches and clifftop walks.</p>
          <a dsyButton routerLink="/cards">Browse trips</a>
        </div>
      </dsy-hero-content>
    </dsy-hero>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class CoastalEscapeHero {}
