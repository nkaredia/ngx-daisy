import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import type { DsyButtonSize } from '@ngx-daisy/core/button';

export type DsyAuraPreset = 'gold' | 'silver' | 'rainbow' | 'holo';

/** A decorative native frame around projected content. */
@Component({
  selector: 'GridLayout[dsyAura]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout class="dsy-native-aura-content" [class]="contentClass()">
      <ng-content />
    </GridLayout>
  `,
  styleUrl: './aura.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': 'classes()' },
})
export class DsyAura {
  readonly preset = input<DsyAuraPreset>('gold');
  readonly size = input<DsyButtonSize>('md');
  readonly dual = input(false, { transform: booleanAttribute });
  readonly glow = input(false, { transform: booleanAttribute });
  readonly contentClass = input('');

  protected readonly classes = computed(() =>
    [
      'dsy-native-aura',
      `dsy-native-aura-${this.preset()}`,
      `dsy-native-aura-${this.size()}`,
      this.dual() ? 'dsy-native-aura-dual' : '',
      this.glow() ? 'dsy-native-aura-glow' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );
}
