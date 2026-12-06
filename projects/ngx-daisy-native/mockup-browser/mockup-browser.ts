import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'StackLayout[dsyMockupBrowser]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-mockup-browser' },
  template: '<ng-content select="[dsyBrowserToolbar]" /><ng-content />',
  styleUrl: './mockup-browser.scss',
})
export class DsyMockupBrowser {}

@Directive({
  selector: '[dsyBrowserToolbar]',
  standalone: true,
  host: { class: 'dsy-native-browser-toolbar' },
})
export class DsyBrowserToolbar {}
