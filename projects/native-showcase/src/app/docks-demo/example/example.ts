import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  signal,
} from '@angular/core';
import { DsyDock, DsyDockItem } from '@ngx-daisy/native/dock';
import { DsyButton } from '@ngx-daisy/native/button';
import { House, Inbox, Settings } from 'lucide';
import type { DsyButtonSize } from '@ngx-daisy/core/button';
import { DsyButtonIcon } from '@ngx-daisy/native/control-icon';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-docks-preview',
  standalone: true,
  imports: [DsyDock, DsyDockItem, DsyButton, DsyButtonIcon],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeDockPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly destination = signal('Home');
  protected readonly items = [
    { label: 'Home', icon: House },
    { label: 'Inbox', icon: Inbox },
    { label: 'Settings', icon: Settings },
  ];
  protected readonly size = computed(() => this.value<DsyButtonSize>('size', 'md'));

  protected value<T extends PlaygroundValue>(property: string, fallback: T): T {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? (values[property] as T) : fallback;
  }
}
