import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
} from '@angular/core';
import { DsyAvatar } from '@ngx-daisy/native/avatar';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-avatars-preview',
  standalone: true,
  imports: [DsyAvatar],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  styleUrl: './example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeAvatarsPreview {
  readonly values = input<PlaygroundValues>([]);
  readonly teamImage = '~/assets/display/ngx-daisy-team.png';

  protected setting(property: string, fallback?: any): any {
    const values = this.values()[0];
    return values && Object.hasOwn(values, property) ? values[property] : fallback;
  }
}
