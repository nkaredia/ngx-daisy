import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';
import { DsyAccordion } from '@ngx-daisy/native/accordion';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyCollapse } from '@ngx-daisy/native/collapse';
import type { PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-accordions-preview',
  standalone: true,
  imports: [DsyAccordion, DsyButton, DsyCollapse],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  styleUrl: './example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeAccordionsPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly multi = computed(() => this.values()[0]?.['multi'] === true);
}
