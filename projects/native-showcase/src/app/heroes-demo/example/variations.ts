import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyHero, DsyHeroContent } from '@ngx-daisy/native/hero';

@Component({
  selector: 'app-heroes-variation',
  standalone: true,
  imports: [DsyHero, DsyHeroContent],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyHero>
      <StackLayout dsyHeroContent>
        <Label text="Design week" accessibilityRole="header" class="text-xl font-semibold"></Label>
        <Label text="See what teams are building this month." textWrap="true"></Label>
      </StackLayout>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeHeroVariation {}
