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
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyOtp } from '@ngx-daisy/native/otp';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-otp-preview',
  standalone: true,
  imports: [DsyButton, DsyOtp],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  styleUrl: './example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeOtpPreview {
  readonly values = input<PlaygroundValues>([]);
  private readonly configuredCode = computed(() => {
    const code = this.value('value', '');
    return typeof code === 'string' ? code : '';
  });
  readonly code = linkedSignal(this.configuredCode);
  readonly notice = signal('');
  readonly ready = computed(() => {
    const length = this.value('length', 6);
    const count = Number.isFinite(length) ? Math.max(1, Math.min(8, Math.floor(length))) : 6;
    const code = this.code();
    return (
      !this.value('hidden', false) &&
      !this.value('disabled', false) &&
      Array.from(code).length === count &&
      (!this.value('numeric', true) || /^[0-9]+$/.test(code))
    );
  });

  value(property: string, fallback?: any): any {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? values[property] : fallback;
  }

  edit(code: string): void {
    this.code.set(code);
    this.notice.set('');
  }

  verify(): void {
    if (this.ready()) this.notice.set('Code verified in this example.');
  }
}
