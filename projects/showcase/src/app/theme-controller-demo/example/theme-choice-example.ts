import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { DsyThemeController } from '@ngx-daisy/cdk/theme-controller';

@Component({
  selector: 'demo-theme-choice-example',
  imports: [DsyThemeController],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <label class="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        class="toggle"
        dsyThemeController="dark"
        (changed)="dark.set($event.checked)"
      />
      Dark reading preview
    </label>
    <div
      class="mt-4 rounded-box border border-base-300 bg-base-100 p-4 text-base-content"
      [attr.data-theme]="dark() ? 'dark' : 'light'"
    >
      <p class="font-semibold">Field notes</p>
      <p class="mt-1 text-sm">Review the observations from your latest visit.</p>
    </div>
  `,
})
export class ThemeChoiceExample {
  readonly dark = signal(false);
}
