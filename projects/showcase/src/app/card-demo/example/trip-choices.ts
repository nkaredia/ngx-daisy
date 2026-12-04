import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyCard, DsyCardActions, DsyCardBody, DsyCardTitle } from '@ngx-daisy/cdk/card';

@Component({
  selector: 'demo-card-trip-choices',
  imports: [DsyButton, DsyCard, DsyCardActions, DsyCardBody, DsyCardTitle],
  host: { class: 'block w-full' },
  template: `
    <div class="flex flex-wrap gap-4">
      <article dsyCard border="solid" class="min-w-0 grow basis-60 bg-base-100">
        <figure>
          <img
            src="/display/mountain.svg"
            alt=""
            width="960"
            height="540"
            class="h-40 w-full object-cover"
            loading="lazy"
          />
        </figure>
        <div dsyCardBody>
          <h4 dsyCardTitle>Alpine escape</h4>
          <p>A quiet weekend above the clouds.</p>
          <div dsyCardActions>
            <button
              dsyButton
              type="button"
              variant="outline"
              (click)="selected.set('Alpine escape')"
            >
              Choose Alpine escape
            </button>
          </div>
        </div>
      </article>

      <article dsyCard border="dash" class="min-w-0 grow basis-60 bg-base-100">
        <figure>
          <img
            src="/display/coast.svg"
            alt=""
            width="960"
            height="540"
            class="h-40 w-full object-cover"
            loading="lazy"
          />
        </figure>
        <div dsyCardBody>
          <h4 dsyCardTitle>Coastal trails</h4>
          <p>Follow the shoreline at your own pace.</p>
          <div dsyCardActions>
            <button
              dsyButton
              type="button"
              variant="outline"
              (click)="selected.set('Coastal trails')"
            >
              Choose Coastal trails
            </button>
          </div>
        </div>
      </article>
    </div>

    <p class="mt-4 text-sm" role="status">
      {{ selected() ? 'Selected: ' + selected() : 'No destination selected' }}
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TripChoices {
  protected readonly selected = signal<string | null>(null);
}
