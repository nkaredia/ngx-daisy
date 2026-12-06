import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import { DsyNavbar, DsyNavbarStart, DsyNavbarCenter, DsyNavbarEnd } from '@ngx-daisy/native/navbar';
import { DsyButton } from '@ngx-daisy/native/button';
import { Menu, Bell } from 'lucide';
import { DsyButtonIcon } from '@ngx-daisy/native/control-icon';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-navbars-preview',
  standalone: true,
  imports: [DsyNavbar, DsyNavbarStart, DsyNavbarCenter, DsyNavbarEnd, DsyButton, DsyButtonIcon],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeNavbarPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly menu = Menu;
  protected readonly bell = Bell;
  protected readonly view = signal('Project overview');

  protected value<T extends PlaygroundValue>(property: string, fallback: T): T {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? (values[property] as T) : fallback;
  }
}
