import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core';

@Component({
  selector: 'FlexboxLayout[dsyFooter]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-footer',
    '[class.dsy-native-footer-centered]': 'center()',
    '[flexDirection]': 'orientation() === "vertical" ? "column" : "row"',
    '[flexWrap]': 'orientation() === "vertical" ? "nowrap" : "wrap"',
    '[alignItems]': 'center() && orientation() === "vertical" ? "center" : "stretch"',
    '[justifyContent]': 'center() ? "center" : "flex-start"',
  },
  template: '<ng-content />',
  styleUrl: './footer.scss',
})
export class DsyFooter {
  readonly orientation = input<'horizontal' | 'vertical'>('vertical');
  readonly center = input(false, { transform: booleanAttribute });
}

@Directive({
  selector: 'Label[dsyFooterTitle]',
  standalone: true,
  host: { class: 'dsy-native-footer-title', accessibilityRole: 'header', textWrap: 'true' },
})
export class DsyFooterTitle {}
