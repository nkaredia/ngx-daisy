import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import { DsyFileInput, type DsyNativeFile } from '@ngx-daisy/native/file-input';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-file-inputs-preview',
  standalone: true,
  imports: [DsyFileInput],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  styleUrl: './example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeFileInputsPreview {
  readonly values = input<PlaygroundValues>([]);
  readonly receipts = signal<readonly DsyNativeFile[] | null>(null);
  readonly error = signal('');

  protected setting(property: string, fallback?: any): any {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? values[property] : fallback;
  }

  protected update(files: readonly DsyNativeFile[] | null): void {
    this.receipts.set(files);
    this.error.set('');
  }

  protected formatSize(size: number | undefined): string {
    if (size === undefined) return 'Attachment';
    if (size < 1024) return `${size} bytes`;
    return `${Math.round(size / 1024)} KB`;
  }
}
