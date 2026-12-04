import { NgComponentOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  type Type,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { providePlayground } from '../playground/provide-playground';
import { documentation } from './input-masking-documentation.code';
import { maskingSections, playground } from './playground';

@Component({
  selector: 'demo-input-masking-demo',
  imports: [
    NgComponentOutlet,
    ComponentDocumentation,
    DocumentationHeader,
    DocumentationPage,
    InlinePreviewShell,
  ],
  providers: providePlayground(playground),
  templateUrl: './input-masking-demo.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class InputMaskingDemo {
  private readonly destroyRef = inject(DestroyRef);
  private readonly advancedPlaceholders =
    viewChildren<ElementRef<HTMLElement>>('advancedPlaceholder');
  protected readonly advancedExamples = signal<Type<unknown> | null>(null);
  protected readonly advancedStatus = signal<'waiting' | 'loading' | 'error'>('waiting');
  protected readonly documentation = documentation;
  protected readonly playground = playground;
  protected readonly sections = maskingSections.map((section) => ({
    ...section,
    examples: playground.inlinePreviews.filter((preview) => preview.section === section.id),
  }));
  protected readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'input-masking-overview', label: 'Overview' },
    ...maskingSections,
  ]);

  constructor() {
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') {
        void this.loadAdvancedExamples();
        return;
      }

      const observer = new IntersectionObserver((entries) => {
        if (this.advancedStatus() !== 'waiting' || !entries.some((entry) => entry.isIntersecting)) {
          return;
        }
        observer.disconnect();
        void this.loadAdvancedExamples();
      });
      for (const target of this.advancedPlaceholders()) observer.observe(target.nativeElement);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private async loadAdvancedExamples(): Promise<void> {
    this.advancedStatus.set('loading');
    try {
      const { AdvancedMaskExamples } = await import('./advanced/advanced-mask-examples');
      if (!this.destroyRef.destroyed) this.advancedExamples.set(AdvancedMaskExamples);
    } catch {
      if (!this.destroyRef.destroyed) this.advancedStatus.set('error');
    }
  }
}
