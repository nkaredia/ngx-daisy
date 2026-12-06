import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyLink } from '@ngx-daisy/native/link';

@Component({
  selector: 'app-links-variations',
  standalone: true,
  imports: [DsyLink],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <Button
      dsyLink
      text="NativeScript documentation"
      href="https://docs.nativescript.org/"
      dsyColor="primary"
    ></Button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeLinksVariations {}
