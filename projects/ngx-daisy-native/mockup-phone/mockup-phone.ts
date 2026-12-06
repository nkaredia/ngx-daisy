import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
} from '@angular/core';

@Component({
  selector: 'StackLayout[dsyMockupPhone]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-mockup-phone' },
  template: `
    <StackLayout class="dsy-native-phone-display" [class]="displayClass()">
      <StackLayout
        class="dsy-native-phone-camera"
        [class]="cameraClass()"
        accessibilityHidden="true"
      ></StackLayout>
      <ng-content />
    </StackLayout>
  `,
  styleUrl: './mockup-phone.scss',
})
export class DsyMockupPhone {
  readonly displayClass = input('');
  readonly cameraClass = input('');
}
