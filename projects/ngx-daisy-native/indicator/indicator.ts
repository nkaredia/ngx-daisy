import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core';

export type DsyIndicatorHorizontal = 'start' | 'center' | 'end';
export type DsyIndicatorVertical = 'top' | 'middle' | 'bottom';

/** Places projected status views over the primary content in one native grid cell. */
@Component({
  selector: 'GridLayout[dsyIndicator]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: '<ng-content /><ng-content select="[dsyIndicatorItem]" />',
  host: { class: 'dsy-native-indicator' },
})
export class DsyIndicator {}

@Directive({
  selector: '[dsyIndicatorItem]',
  standalone: true,
  host: {
    class: 'dsy-native-indicator-item',
    '[attr.horizontalAlignment]': 'horizontal()',
    '[attr.verticalAlignment]': 'vertical()',
    '[attr.accessibilityHidden]': 'decorative()',
    isUserInteractionEnabled: 'false',
  },
})
export class DsyIndicatorItem {
  readonly horizontal = input<DsyIndicatorHorizontal>('end');
  readonly vertical = input<DsyIndicatorVertical>('top');
  /** Hide the status when nearby content already provides its meaning. */
  readonly decorative = input(false, { transform: booleanAttribute });
}
