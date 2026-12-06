import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
} from '@angular/core';

@Component({
  selector: 'FlexboxLayout[dsyStats]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[attr.flexDirection]': 'orientation() === "horizontal" ? "row" : "column"',
    flexWrap: 'wrap',
    class: 'dsy-native-stats',
  },
})
export class DsyStats {
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
}

@Component({
  selector: 'GridLayout[dsyStat]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout class="dsy-native-stat-metric">
      <ng-content select="[dsyStatTitle]" />
      <ng-content select="[dsyStatValue]" />
      <ng-content select="[dsyStatDesc]" />
      <ng-content />
    </StackLayout>
    <StackLayout col="1" class="dsy-native-stat-figure">
      <ng-content select="[dsyStatFigure]" />
    </StackLayout>
    <StackLayout row="1" colSpan="2">
      <ng-content select="[dsyStatActions]" />
    </StackLayout>
  `,
  styleUrl: './stat.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-stat',
    columns: '*, auto',
    rows: 'auto, auto',
  },
})
export class DsyStat {}

@Directive({
  selector: 'Label[dsyStatTitle]',
  standalone: true,
  host: { class: 'dsy-native-stat-title', textWrap: 'true' },
})
export class DsyStatTitle {}

@Directive({
  selector: 'Label[dsyStatValue]',
  standalone: true,
  host: { class: 'dsy-native-stat-value', textWrap: 'true' },
})
export class DsyStatValue {}

@Directive({
  selector: 'Label[dsyStatDesc]',
  standalone: true,
  host: { class: 'dsy-native-stat-desc', textWrap: 'true' },
})
export class DsyStatDesc {}
