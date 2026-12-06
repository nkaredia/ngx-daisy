import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyNavbar, DsyNavbarCenter, DsyNavbarEnd } from '@ngx-daisy/native/navbar';
import { DsyButton } from '@ngx-daisy/native/button';

@Component({
  selector: 'app-navbars-variation',
  standalone: true,
  imports: [DsyNavbar, DsyNavbarCenter, DsyNavbarEnd, DsyButton],
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <GridLayout dsyNavbar label="Gallery navigation">
      <Label dsyNavbarCenter text="Gallery" accessibilityRole="header"></Label>
      <Button dsyButton dsyNavbarEnd text="Edit" size="sm" variant="ghost"></Button>
    </GridLayout>
  `,
})
export class NativeNavbarVariation {}
