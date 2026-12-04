# @ngx-daisy/cdk/badge

`DsyBadge` displays a status or label. `DsyChips` uses the same badge styling for editable tokens and selectable options. The showcase demonstrates both at `/badges`.

## Editable chips

Import `DsyChips` from `@ngx-daisy/cdk/badge`. In the default `entry` mode, type a value and press Enter or Add. Use the edit and remove buttons on a chip. Enter saves an edit and Escape cancels it. Entry trims surrounding whitespace and rejects duplicate values. The draft stays local until you save it.

```ts
import { Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyChips } from '@ngx-daisy/cdk/badge';

@Component({
  selector: 'app-project-tags',
  imports: [DsyChips, FormField],
  template: `<dsy-chips aria-label="Project tags" [formField]="fields.tags" />`,
})
export class ProjectTags {
  readonly project = signal({ tags: ['Design', 'QA'] as readonly string[] });
  readonly fields = form(this.project);
}
```

## Selectable chips

Set `mode="selection"` and pass `options` with unique string `value` keys, visible `label` text, and optional `disabled` flags. Selection uses native checkboxes by default. Set `[multiple]="false"` for radios and bind an empty array or a one-item array. The form value always contains option IDs. Disabled and read-only states prevent changes in both modes.

Use `[(value)]` for app-owned state or Angular Signal Forms and `DsyFormField` for reactive labels, hints, validation and touch. Use `minLength(path.tags, 1)` in the schema to require at least one chip. Use `color`, `size`, `chipClass` and `inputClass` to style the badges and entry field. See the [Data Display guide](../../../docs/data-display.md) for static badge variants.
