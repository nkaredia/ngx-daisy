import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  signal,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyList, DsyListRow } from '@ngx-daisy/native/list';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-lists-preview',
  standalone: true,
  imports: [DsyButton, DsyList, DsyListRow],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeListsPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly divider = computed(
    () => (this.values()[0]?.['divider'] as boolean | undefined) ?? true,
  );
  protected readonly openInvoice = signal('');
}
