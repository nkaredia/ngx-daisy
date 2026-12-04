# Searchable Select

Import `DsySearchableSelect` from `@ngx-daisy/cdk/searchable-select`. Use it for a single choice from a list people can filter by typing. Each option has a unique string `value`, a visible `label`, and an optional `disabled` flag.

```ts
import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import {
  DsySearchableSelect,
  type DsySearchableSelectOption,
} from '@ngx-daisy/cdk/searchable-select';

@Component({
  selector: 'app-workspace-field',
  imports: [DsySearchableSelect, DsyFormField, DsyHint, FormField],
  template: `
    <dsy-form-field label="Workspace">
      <dsy-searchable-select
        [formField]="fields.workspaceId"
        [options]="workspaces"
        placeholder="Search workspaces"
      />
      <dsy-hint>Choose the workspace for this project.</dsy-hint>
    </dsy-form-field>
  `,
})
export class WorkspaceField {
  readonly workspaces: readonly DsySearchableSelectOption[] = [
    { value: 'ops', label: 'Operations' },
    { value: 'product', label: 'Product Studio' },
    { value: 'archive', label: 'Archive', disabled: true },
  ];

  readonly fields = form(signal<{ workspaceId: string | null }>({ workspaceId: 'ops' }), (path) => {
    required(path.workspaceId);
  });
}
```

The selected label appears in the input. A case-insensitive search filters by label. Typing leaves the committed ID in the form while the list is open. Choose a suggestion to commit its ID and emit `optionSelected`. Duplicate labels can represent different IDs. Include enough detail in the labels for people to distinguish the choices.

Arrow keys move the highlight and skip disabled choices. Enter or a click commits the highlighted or clicked option. Escape, Tab, and clicking outside discard the search and show the committed label. A query with zero matches displays `emptyText` without offering a selection. The input retains focus while navigating suggestions. [ARIA combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)

You can also bind `[(value)]` to standalone state. Write `null` to clear the selection. A programmatic ID is preserved during option loading, and its label appears when the matching option is available. Use Angular Forms validation for required or allowed values. If set, `name` submits the committed ID in a native form, with an empty string for `null`.

Use `DsyFormField` or give the input an explicit accessible label. `inputClass` and `panelClass` accept app-owned styles. The popup inherits its field's daisyUI theme. See the examples at `/searchable-selects`.
