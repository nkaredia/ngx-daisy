import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';
import { ExampleCode } from '../playground/example-code';
import type { Playground } from '../playground/playground.types';
import { ApiReference } from './api-reference';
import type { ComponentDocumentationContent } from './component-documentation.types';

@Component({
  selector: 'demo-component-documentation',
  imports: [ApiReference, ExampleCode],
  templateUrl: './component-documentation.html',
  styleUrl: './component-documentation.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ComponentDocumentation {
  readonly content = input.required<ComponentDocumentationContent>();
  readonly playground = input.required<Playground>();
}
