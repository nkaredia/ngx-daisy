import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'GridLayout[dsyHero]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-hero' },
  template: `
    <ng-content select="[dsyHeroBackdrop]" />
    <ng-content select="[dsyHeroOverlay]" />
    <ng-content />
  `,
  styleUrl: './hero.scss',
})
export class DsyHero {}

@Directive({
  selector: '[dsyHeroContent]',
  standalone: true,
  host: { class: 'dsy-native-hero-content' },
})
export class DsyHeroContent {}

@Directive({
  selector: '[dsyHeroBackdrop]',
  standalone: true,
  host: {
    class: 'dsy-native-hero-backdrop',
    accessibilityHidden: 'true',
    isUserInteractionEnabled: 'false',
  },
})
export class DsyHeroBackdrop {}

@Directive({
  selector: '[dsyHeroOverlay]',
  standalone: true,
  host: {
    class: 'dsy-native-hero-overlay',
    accessibilityHidden: 'true',
    isUserInteractionEnabled: 'false',
  },
})
export class DsyHeroOverlay {}
