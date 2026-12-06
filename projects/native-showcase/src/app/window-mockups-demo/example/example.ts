import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import { DsyMockupWindow } from '@ngx-daisy/native/mockup-window';
import { DsyButton } from '@ngx-daisy/native/button';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-window-mockups-example',
  standalone: true,
  imports: [DsyMockupWindow, DsyButton],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeWindowMockupExample {
  readonly values = input<PlaygroundValues>([]);
  protected readonly synced = signal(false);
}
