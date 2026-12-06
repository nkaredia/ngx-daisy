import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import { DsyHero, DsyHeroContent, DsyHeroBackdrop, DsyHeroOverlay } from '@ngx-daisy/native/hero';
import { DsyButton } from '@ngx-daisy/native/button';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-heroes-example',
  standalone: true,
  imports: [DsyHero, DsyHeroContent, DsyHeroBackdrop, DsyHeroOverlay, DsyButton],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeHeroExample {
  readonly values = input<PlaygroundValues>([]);
  protected readonly started = signal(false);
}
