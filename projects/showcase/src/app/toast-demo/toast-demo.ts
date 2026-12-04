import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './toast-documentation.code';
import { playground } from './playground';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  signal,
  inject,
  DestroyRef,
} from '@angular/core';
import { DsyToast, DsyToastOutlet, DsyToastService } from '@ngx-daisy/cdk/toast';

@Component({
  providers: providePlayground(playground),
  selector: 'demo-toast-demo',
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    Playground,
    InlinePreviewShell,
    DsyToast,
    DsyToastOutlet,
  ],
  templateUrl: './toast-demo.html',
  styleUrl: './toast-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ToastDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'toast-overview', label: 'Overview' },
    { id: 'toast-start', label: 'Get started' },
    { id: 'toast-playground', label: 'Playground' },
    { id: 'toast-examples', label: 'Notification patterns' },
  ]);
  readonly service = inject(DsyToastService);
  constructor() {
    const original = this.service.accessibility();
    inject(DestroyRef).onDestroy(() => {
      this.service.clear();
      this.service.setAccessibility(original);
    });
  }
  togglePersistence() {
    this.service.setAccessibility({ persistent: !this.service.accessibility().persistent });
  }
  toggleAnnouncements() {
    this.service.setAccessibility({
      announcements: this.service.accessibility().announcements === 'off' ? 'original' : 'off',
    });
  }
  notify() {
    this.service.show('Project saved', { color: 'success' });
  }
  timed() {
    this.service.show('Background sync complete', { color: 'info', duration: 5000 });
  }
}
