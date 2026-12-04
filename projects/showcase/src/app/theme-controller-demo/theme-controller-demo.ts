import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './theme-controller-documentation.code';
import { playground } from './playground';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { DsyThemeController } from '@ngx-daisy/cdk/theme-controller';
import { DsyButton } from '@ngx-daisy/cdk/button';
@Component({
  selector: 'demo-theme-controller-demo',
  standalone: true,
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    Playground,
    InlinePreviewShell,
    DsyThemeController,
    DsyButton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './theme-controller-demo.html',
  styleUrl: './theme-controller-demo.scss',
})
export class ThemeControllerDemo {
  readonly playground = playground;
  readonly starter = playground.inlinePreviews[0];
  readonly documentation = documentation;
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'theme-controller-overview', label: 'Overview' },
    { id: 'theme-controller-start', label: 'Get started' },
    { id: 'theme-controller-playground', label: 'Playground' },
    { id: 'theme-controller-examples', label: 'UI examples' },
  ]);
  readonly theme = signal('light');
  readonly themes = ['light', 'dark', 'cupcake', 'synthwave'];
}
