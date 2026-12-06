import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import type { EventData, View } from '@nativescript/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyDrawer } from '@ngx-daisy/native/drawer';
import { DsyButtonIcon } from '@ngx-daisy/native/control-icon';
import { Menu, X } from 'lucide';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-drawers-preview',
  standalone: true,
  imports: [DsyButton, DsyDrawer, DsyButtonIcon],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeDrawersPreview {
  readonly values = input<PlaygroundValues>([]);
  private readonly initial = computed(() => this.setting<boolean>('opened', false));
  readonly opened = linkedSignal(this.initial);
  protected readonly menu = Menu;
  protected readonly close = X;

  protected open(drawer: DsyDrawer, event: EventData): void {
    drawer.open(event.object as View);
  }

  protected setting<T extends PlaygroundValue>(name: string, fallback: T): T {
    const values = this.values()[0];
    return values && Object.hasOwn(values, name) ? (values[name] as T) : fallback;
  }
}
