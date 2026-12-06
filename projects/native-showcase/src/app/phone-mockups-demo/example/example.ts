import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import { DsyMockupPhone } from '@ngx-daisy/native/mockup-phone';
import { DsyButton } from '@ngx-daisy/native/button';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-phone-mockups-example',
  standalone: true,
  imports: [DsyMockupPhone, DsyButton],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativePhoneMockupExample {
  readonly values = input<PlaygroundValues>([]);
  protected readonly tracking = signal(false);
}
