import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import type { DocumentationSection } from '../documentation/documentation.types';
import { ExampleCode } from '../playground/example-code';
import { gettingStartedCode } from './getting-started.code';

@Component({
  selector: 'demo-getting-started',
  imports: [DocumentationPage, ExampleCode, RouterLink],
  templateUrl: './getting-started.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class GettingStarted {
  protected readonly code = gettingStartedCode;
  protected readonly sections: readonly DocumentationSection[] = [
    { id: 'getting-started-create', label: 'Create an Angular app' },
    { id: 'getting-started-install', label: 'Install the packages' },
    { id: 'getting-started-styles', label: 'Configure styles' },
    { id: 'getting-started-component', label: 'Your first component' },
    { id: 'getting-started-delivery', label: 'Forms and dialogs' },
  ];
}
