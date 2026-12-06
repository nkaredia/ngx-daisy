import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyLoader } from '@ngx-daisy/native/loader';

@Component({
  selector: 'app-native-loader-progress-example',
  standalone: true,
  imports: [DsyLoader],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout class="bg-base-200 rounded-box p-4">
      <Label text="Uploading 3 of 5 files" class="font-semibold mb-3" textWrap="true"></Label>
      <GridLayout
        dsyLoader
        variant="bar"
        dsyColor="primary"
        size="lg"
        [value]="60"
        label="File upload"
      />
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeLoaderProgressExample {}

@Component({
  selector: 'app-native-loader-section-example',
  standalone: true,
  imports: [DsyLoader],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout rows="auto, *" class="bg-base-200 rounded-box p-4">
      <Label text="Shared calendars" class="font-semibold mb-2" textWrap="true"></Label>
      <GridLayout row="1" minHeight="96">
        <Label text="Team availability" textWrap="true"></Label>
        <GridLayout
          dsyLoader
          placement="overlay"
          variant="spinner"
          size="sm"
          showLabel
          label="Refreshing availability"
        />
      </GridLayout>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeLoaderSectionExample {}
