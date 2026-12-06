import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
} from '@angular/core';

@Component({
  selector: 'GridLayout[dsyNavbar]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-navbar',
    columns: '*, auto, *',
    '[accessibilityLabel]': 'label()',
  },
  template: '<ng-content />',
  styleUrl: './navbar.scss',
})
export class DsyNavbar {
  readonly label = input('Primary navigation');
}

@Directive({
  selector: '[dsyNavbarStart]',
  standalone: true,
  host: { col: '0', class: 'dsy-native-navbar-start' },
})
export class DsyNavbarStart {}

@Directive({
  selector: '[dsyNavbarCenter]',
  standalone: true,
  host: { col: '1', class: 'dsy-native-navbar-center' },
})
export class DsyNavbarCenter {}

@Directive({
  selector: '[dsyNavbarEnd]',
  standalone: true,
  host: { col: '2', class: 'dsy-native-navbar-end' },
})
export class DsyNavbarEnd {}
