import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';
import type { ApiReferenceEntryPoint, ApiReferenceInput } from '../playground/playground.types';

@Component({
  selector: 'demo-api-reference',
  imports: [NgTemplateOutlet],
  templateUrl: './api-reference.html',
  styleUrl: './api-reference.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ApiReference {
  readonly entries = input<readonly ApiReferenceEntryPoint[]>();

  protected readonly groups = computed(() =>
    this.entries()?.map(({ entryPoint, declarations }) => ({
      entryPoint,
      declarations: declarations.filter(({ kind }) => kind !== 'type' && kind !== 'constant'),
      supporting: declarations.filter(({ kind }) => kind === 'type' || kind === 'constant'),
    })),
  );

  protected defaultValue(property: ApiReferenceInput): string {
    if (property.required) return 'Required';
    if ('default' in property) return JSON.stringify(property.default) ?? 'undefined';
    if (!property.defaultExpression) return '—';
    if (/inject\(|next\(/.test(property.defaultExpression)) return 'Resolved at runtime';
    if (/=>/.test(property.defaultExpression)) return 'Function';
    return property.defaultExpression;
  }
}
