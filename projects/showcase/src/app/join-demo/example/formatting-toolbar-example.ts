import { Toolbar, ToolbarWidget } from '@angular/aria/toolbar';
import { ChangeDetectionStrategy, Component, ViewEncapsulation, signal } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyJoin, DsyJoinItem } from '@ngx-daisy/cdk/join';

@Component({
  selector: 'demo-formatting-toolbar-example',
  imports: [DsyJoin, DsyJoinItem, DsyButton, Toolbar, ToolbarWidget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="space-y-3">
      <dsy-join ngToolbar aria-label="Text formatting" [softDisabled]="false">
        <button
          dsyButton
          dsyJoinItem
          ngToolbarWidget
          type="button"
          [active]="bold()"
          [attr.aria-pressed]="bold()"
          (click)="bold.set(!bold())"
        >
          Bold
        </button>
        <button dsyButton dsyJoinItem ngToolbarWidget type="button" disabled>Link</button>
        <button
          dsyButton
          dsyJoinItem
          ngToolbarWidget
          type="button"
          [active]="italic()"
          [attr.aria-pressed]="italic()"
          (click)="italic.set(!italic())"
        >
          Italic
        </button>
      </dsy-join>
      <p [class.font-bold]="bold()" [class.italic]="italic()">Quarterly product update</p>
    </div>
  `,
})
export class FormattingToolbarExample {
  readonly bold = signal(false);
  readonly italic = signal(false);
}
