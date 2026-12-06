import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyMockupBrowser, DsyBrowserToolbar } from '@ngx-daisy/native/mockup-browser';

@Component({
  selector: 'app-browser-mockups-variation',
  standalone: true,
  imports: [DsyMockupBrowser, DsyBrowserToolbar],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyMockupBrowser>
      <Label dsyBrowserToolbar text="status.example" textWrap="true"></Label>
      <Label text="All systems operational" class="p-4" textWrap="true"></Label>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeBrowserMockupVariation {}
