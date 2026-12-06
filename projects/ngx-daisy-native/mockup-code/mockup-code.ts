import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
} from '@angular/core';

@Component({
  selector: 'StackLayout[dsyMockupCode]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-mockup-code' },
  template: '<ng-content />',
  styleUrl: './mockup-code.scss',
})
export class DsyMockupCode {}

@Component({
  selector: 'GridLayout[dsyCodeLine]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-code-line', columns: 'auto, *' },
  template: `
    @if (prefix()) {
      <Label
        col="0"
        class="dsy-native-code-prefix"
        [text]="prefix()"
        accessibilityHidden="true"
      ></Label>
    }
    <StackLayout col="1"><ng-content /></StackLayout>
  `,
  styleUrl: './mockup-code.scss',
})
export class DsyCodeLine {
  readonly prefix = input('>', { alias: 'dsyCodeLine' });
}
