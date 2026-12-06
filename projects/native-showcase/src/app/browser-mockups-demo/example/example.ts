import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import { DsyMockupBrowser, DsyBrowserToolbar } from '@ngx-daisy/native/mockup-browser';
import { DsyButton } from '@ngx-daisy/native/button';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-browser-mockups-example',
  standalone: true,
  imports: [DsyMockupBrowser, DsyBrowserToolbar, DsyButton],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeBrowserMockupExample {
  readonly values = input<PlaygroundValues>([]);
  protected readonly bookmarked = signal(false);
}
