import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import type { DsyButtonSize } from '@ngx-daisy/core/button';
import { DsyLink } from '@ngx-daisy/native/link';
import { DsyMenu, DsyMenuItem, type DsyMenuOrientation } from '@ngx-daisy/native/menu';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-menus-preview',
  standalone: true,
  imports: [DsyLink, DsyMenu, DsyMenuItem],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeMenusPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly section = signal('Overview');
  protected readonly areas = [
    { name: 'Overview', disabled: false },
    { name: 'Reports', disabled: false },
    { name: 'Audit log', disabled: true },
  ];
  protected size(): DsyButtonSize {
    return (this.values()[0]?.['size'] as DsyButtonSize | undefined) ?? 'md';
  }

  protected orientation(): DsyMenuOrientation {
    return this.values()[0]?.['orientation'] === 'horizontal' ? 'horizontal' : 'vertical';
  }
}
