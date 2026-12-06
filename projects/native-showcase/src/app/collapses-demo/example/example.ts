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
import { DsyCollapse } from '@ngx-daisy/native/collapse';
import { DsyInput } from '@ngx-daisy/native/input';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-collapses-preview',
  standalone: true,
  imports: [DsyCollapse, DsyInput],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  styleUrl: './example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeCollapsesPreview {
  readonly values = input<PlaygroundValues>([]);
  private readonly configuredOpen = computed(() => this.setting('opened', false) === true);
  readonly expanded = linkedSignal(this.configuredOpen);
  readonly note = signal('');

  protected setting(property: string, fallback?: any): any {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? values[property] : fallback;
  }
}
