import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import { DsyMockupCode, DsyCodeLine } from '@ngx-daisy/native/mockup-code';
import { DsyButton } from '@ngx-daisy/native/button';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-code-mockups-example',
  standalone: true,
  imports: [DsyMockupCode, DsyCodeLine, DsyButton],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeCodeMockupExample {
  readonly values = input<PlaygroundValues>([]);
  protected readonly verified = signal(false);
}
