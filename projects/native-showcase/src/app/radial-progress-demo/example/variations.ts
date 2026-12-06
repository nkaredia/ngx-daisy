import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyRadialProgress } from '@ngx-daisy/native/radial-progress';

@Component({
  selector: 'app-radial-upload-example',
  standalone: true,
  imports: [DsyRadialProgress],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout columns="auto, *">
      <GridLayout
        dsyRadialProgress
        [value]="24"
        [max]="48"
        label="Upload progress"
        dsyColor="success"
      />
      <Label col="1" text="Uploading 24 of 48 photos" class="ml-3" textWrap="true"></Label>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeRadialUploadExample {}
