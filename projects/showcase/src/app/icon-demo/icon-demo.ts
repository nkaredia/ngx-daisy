import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './icon-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideHouse, LucideCheck } from '@lucide/angular';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyIcon, type DsyIconColor } from '@ngx-daisy/cdk/icon';

@Component({
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
    DsyButton,
    DsyIcon,
    LucideHouse,
    LucideCheck,
    RouterLink,
  ],
  selector: 'demo-icon-demo',
  styleUrl: './icon-demo.scss',
  templateUrl: './icon-demo.html',
})
export class IconDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly syncStatus = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'icon-overview', label: 'Overview' },
    { id: 'icon-start', label: 'Get started' },
    { id: 'icon-playground', label: 'Playground' },
    { id: 'icon-examples', label: 'Labels and color' },
  ]);
  readonly iconColor = signal<DsyIconColor>('primary');
  readonly iconColors: readonly DsyIconColor[] = [
    'inherit',
    'neutral',
    'primary',
    'secondary',
    'accent',
    'info',
    'success',
    'warning',
    'error',
  ];

  setIconColor(value: string) {
    const color = this.iconColors.find((color) => color === value);
    if (color) this.iconColor.set(color);
  }
}
