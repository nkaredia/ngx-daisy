import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  inject,
  input,
  signal,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyToast, DsyToastService } from '@ngx-daisy/native/toast';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-native-toasts-preview',
  standalone: true,
  imports: [DsyButton, DsyToast],
  providers: [DsyToastService],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeToastsPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly description = signal('A workspace export is ready to request.');
  protected readonly toasts = inject(DsyToastService);

  protected publish(): void {
    this.description.set('Last export: customer-directory.csv');
    this.toasts.show('Export is ready', { color: 'success' });
  }

  protected value(property: string, fallback?: any): any {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? values[property] : fallback;
  }
}
