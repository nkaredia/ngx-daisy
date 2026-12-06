import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import { DsyLink } from '@ngx-daisy/native/link';
import type { DsyButtonColor } from '@ngx-daisy/core/button';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-links-preview',
  standalone: true,
  imports: [DsyLink],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeLinksPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly status = signal<'ready' | 'opened' | 'failed'>('ready');

  protected color(): DsyButtonColor {
    return this.values()[0]?.['color'] as DsyButtonColor;
  }
}
