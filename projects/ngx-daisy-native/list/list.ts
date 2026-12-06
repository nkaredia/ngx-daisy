import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core';

@Component({
  selector: 'StackLayout[dsyList]',
  standalone: true,
  template: '<ng-content />',
  styleUrl: './list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-list' },
})
export class DsyList {}

@Component({
  selector: 'GridLayout[dsyListRow]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout>
      <ng-content select="[dsyListLeading]" />
    </StackLayout>
    <StackLayout col="1" class="dsy-native-list-main">
      <ng-content />
    </StackLayout>
    <StackLayout col="2" class="dsy-native-list-trailing">
      <ng-content select="[dsyListTrailing]" />
    </StackLayout>
  `,
  styleUrl: './list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-list-row',
    columns: 'auto, *, auto',
    '[class.dsy-native-list-divider]': 'divider()',
  },
})
export class DsyListRow {
  readonly divider = input(true, { transform: booleanAttribute });
}
