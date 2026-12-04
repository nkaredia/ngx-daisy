import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiReference } from '../documentation/api-reference';
import { ExampleCode } from '../playground/example-code';
import { setup, navigation, form, styling } from './button.code';
import { playground } from './playground';

@Component({
  selector: 'demo-button-documentation',
  imports: [ApiReference, ExampleCode, RouterLink],
  templateUrl: './button-documentation.html',
  styleUrl: './button-documentation.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ButtonDocumentation {
  readonly apiReference = playground.apiReference;
  readonly setup = setup;
  readonly navigation = navigation;
  readonly form = form;
  readonly styling = styling;
}
