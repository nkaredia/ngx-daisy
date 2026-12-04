import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './mockup-phone-documentation.code';
import { playground } from './playground';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation, signal } from '@angular/core';
import { DsyMockupPhone } from '@ngx-daisy/cdk/mockup-phone';

@Component({
  selector: 'demo-mockup-phone-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyMockupPhone,
  ],
  templateUrl: './mockup-phone-demo.html',
  styleUrl: './mockup-phone-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class MockupPhoneDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly starter = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'mockup-phone-overview', label: 'Overview' },
    { id: 'mockup-phone-start', label: 'Get started' },
    { id: 'mockup-phone-playground', label: 'Playground' },
    { id: 'mockup-phone-examples', label: 'Mobile preview' },
  ]);
  readonly saved = signal(false);
  readonly toggle = (v: boolean) => !v;
}
