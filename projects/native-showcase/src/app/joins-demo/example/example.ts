import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyJoin, DsyJoinItem, type DsyJoinOrientation } from '@ngx-daisy/native/join';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-joins-preview',
  standalone: true,
  imports: [DsyJoin, DsyJoinItem, DsyButton],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeJoinsPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly period = signal('Day');

  protected orientation(): DsyJoinOrientation {
    return this.values()[0]?.['orientation'] === 'vertical' ? 'vertical' : 'horizontal';
  }
}
