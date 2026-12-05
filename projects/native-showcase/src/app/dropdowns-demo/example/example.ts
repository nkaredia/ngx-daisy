import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { Archive, Pin } from 'lucide';
import {
  DsyDropdown,
  DsyDropdownTrigger,
  DsyDropdownContent,
  DsyDropdownItem,
} from '@ngx-daisy/native/dropdown';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyIcon } from '@ngx-daisy/native/icon';
import { DsyToggle } from '@ngx-daisy/native/toggle';
import { lucideArtwork } from '../../icons/svg-artwork';
import type { PlaygroundValues } from '../../playground/types';
@Component({
  selector: 'app-dropdowns-preview',
  standalone: true,
  imports: [
    DsyDropdown,
    DsyDropdownTrigger,
    DsyDropdownContent,
    DsyDropdownItem,
    DsyButton,
    DsyIcon,
    DsyToggle,
    FormField,
  ],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeDropdownsPreview {
  readonly values = input<PlaygroundValues>([]);
  private readonly configuredOpen = computed(() => this.value('opened', false) === true);
  readonly menuOpen = linkedSignal(this.configuredOpen);
  readonly pinned = signal(false);
  readonly preferences = signal({ notifications: true });
  readonly fields = form(this.preferences);
  readonly pinIcon = lucideArtwork(Pin);
  readonly archiveIcon = lucideArtwork(Archive);
  readonly summary = computed(
    () =>
      `${this.pinned() ? 'Pinned collection' : 'Unpinned collection'}. Notifications ${this.preferences().notifications ? 'on' : 'off'}.`,
  );

  togglePin(): void {
    this.pinned.update((pinned) => !pinned);
  }

  value(property: string, fallback?: any): any {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? values[property] : fallback;
  }
}
