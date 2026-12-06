import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
} from '@angular/core';

@Component({
  selector: 'StackLayout[dsyMockupWindow]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-mockup-window' },
  template: `
    <GridLayout class="dsy-native-window-bar" columns="auto, *, auto">
      <StackLayout orientation="horizontal" accessibilityHidden="true">
        <StackLayout class="dsy-native-window-dot dsy-native-window-dot-close"></StackLayout>
        <StackLayout class="dsy-native-window-dot dsy-native-window-dot-minimize"></StackLayout>
        <StackLayout class="dsy-native-window-dot dsy-native-window-dot-expand"></StackLayout>
      </StackLayout>
      @if (title()) {
        <Label
          col="1"
          [text]="title()"
          class="dsy-native-window-title"
          textWrap="true"
          accessibilityRole="header"
        ></Label>
      }
      <StackLayout col="2"><ng-content select="[dsyWindowToolbar]" /></StackLayout>
    </GridLayout>
    <ng-content />
  `,
  styleUrl: './mockup-window.scss',
})
export class DsyMockupWindow {
  readonly title = input('');
}
