import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import { DsyFooter, DsyFooterTitle } from '@ngx-daisy/native/footer';
import { DsyLink } from '@ngx-daisy/native/link';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-footers-example',
  standalone: true,
  imports: [DsyFooter, DsyFooterTitle, DsyLink],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeFooterExample {
  readonly values = input<PlaygroundValues>([]);
  protected readonly destination = signal('Choose a resource');
  protected orientation() {
    return this.values()[0]?.['orientation'] === 'vertical' ? 'vertical' : 'horizontal';
  }
}
