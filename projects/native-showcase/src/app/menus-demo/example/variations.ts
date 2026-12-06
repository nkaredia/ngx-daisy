import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { DsyLink } from '@ngx-daisy/native/link';
import { DsyMenu, DsyMenuItem, DsyMenuSubmenu, DsyMenuTitle } from '@ngx-daisy/native/menu';

@Component({
  selector: 'app-menus-variations',
  standalone: true,
  imports: [DsyLink, DsyMenu, DsyMenuItem, DsyMenuSubmenu, DsyMenuTitle],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyMenu size="sm">
      <Label dsyMenuTitle text="Workspace"></Label>
      <StackLayout dsyMenuSubmenu title="Projects">
        <Button
          dsyLink
          dsyMenuItem
          text="Recent projects"
          [underline]="false"
          (pressed)="section.set('Recent projects')"
        ></Button>
        <Button
          dsyLink
          dsyMenuItem
          text="Archived projects"
          [underline]="false"
          (pressed)="section.set('Archived projects')"
        ></Button>
      </StackLayout>
      @if (section()) {
        <Label [text]="section() + ' selected'"></Label>
      }
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeMenusVariations {
  protected readonly section = signal('');
}
