import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsySkeleton } from '@ngx-daisy/cdk/skeleton';

@Component({
  selector: 'demo-account-summary-placeholder',
  imports: [DsyButton, DsySkeleton],
  host: { class: 'block min-w-0 w-full max-w-sm' },
  template: `
    <div class="rounded-box border border-base-300 bg-base-100 p-3" [attr.aria-busy]="loading()">
      @if (loading()) {
        <div dsySkeleton [animate]="false" class="mb-2 h-4 w-32 max-w-full"></div>
        <div dsySkeleton [animate]="false" class="h-4 w-24 max-w-full"></div>
      } @else {
        <p class="font-semibold">Team plan</p>
        <p class="text-sm">8 seats in use</p>
      }
    </div>
    <button dsyButton type="button" class="mt-3" (click)="loading.set(!loading())">
      {{ loading() ? 'Show account' : 'Show placeholder' }}
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class AccountSummaryPlaceholder {
  protected readonly loading = signal(true);
}
