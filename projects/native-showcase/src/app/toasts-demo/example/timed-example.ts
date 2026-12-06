import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  inject,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyToast, DsyToastService } from '@ngx-daisy/native/toast';

@Component({
  selector: 'app-native-timed-toast-example',
  standalone: true,
  imports: [DsyButton, DsyToast],
  providers: [DsyToastService],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout minHeight="164">
      <Button
        dsyButton
        text="Sync activity"
        variant="outline"
        horizontalAlignment="left"
        verticalAlignment="top"
        (pressed)="toasts.show('Activity is up to date', { color: 'info', duration: 5000 })"
      ></Button>
      <StackLayout dsyToast horizontal="start"></StackLayout>
    </GridLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeTimedToastExample {
  protected readonly toasts = inject(DsyToastService);
}
