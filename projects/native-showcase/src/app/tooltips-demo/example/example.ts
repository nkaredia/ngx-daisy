import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyButtonIcon } from '@ngx-daisy/native/control-icon';
import { DsyTooltip } from '@ngx-daisy/native/tooltip';
import { CircleHelp } from 'lucide';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-native-tooltips-preview',
  standalone: true,
  imports: [DsyButton, DsyButtonIcon, DsyTooltip],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeTooltipsPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly helpIcon = CircleHelp;
  protected readonly saved = signal(false);

  protected value(property: string, fallback?: any): any {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? values[property] : fallback;
  }
}
