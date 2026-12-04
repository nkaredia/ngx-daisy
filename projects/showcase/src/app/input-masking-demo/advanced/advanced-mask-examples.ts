import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { InlinePreviewShell } from '../../playground/inline-preview-shell';
import { providePlayground } from '../../playground/provide-playground';
import type { MaskingExample } from '../playground';
import { playground } from './playground';

@Component({
  selector: 'demo-advanced-mask-examples',
  imports: [InlinePreviewShell],
  providers: providePlayground(playground),
  host: { class: 'contents' },
  template: `
    @for (example of examples(); track example.component) {
      <demo-inline-preview-shell
        [component]="example.component"
        [title]="example.title"
        [description]="example.description ?? ''"
        [showTypescript]="example.showTypescript ?? false"
        presentation="framed"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class AdvancedMaskExamples {
  readonly section = input.required<MaskingExample['section']>();
  protected readonly examples = computed(() =>
    playground.inlinePreviews.filter((preview) => preview.section === this.section()),
  );
}
