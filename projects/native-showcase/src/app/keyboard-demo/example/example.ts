import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
} from '@angular/core';
import type { DsyButtonSize } from '@ngx-daisy/core/button';
import { DsyKbd, DsyKbdGroup } from '@ngx-daisy/native/kbd';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-keyboard-preview',
  standalone: true,
  imports: [DsyKbd, DsyKbdGroup],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeKeyboardPreview {
  readonly values = input<PlaygroundValues>([]);

  protected groupLabel(): string {
    const label = this.values()[0]?.['label'];
    return typeof label === 'string' ? label : 'Command and K, open the command menu';
  }

  protected keySetting<T extends PlaygroundValue>(property: string, fallback: T): T {
    const values = this.values()[1];
    return values && Object.hasOwn(values, property) ? (values[property] as T) : fallback;
  }

  protected size(): DsyButtonSize {
    return this.keySetting<DsyButtonSize>('size', 'md');
  }
}
