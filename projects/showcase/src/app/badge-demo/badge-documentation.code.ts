import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'badge',
  entryPoint: '@ngx-daisy/cdk/badge',
  summary:
    'Display a status label or use the same badge appearance for editable and selectable chips.',
  usage: [
    'Use a short label and semantic color. Prefer a descriptive status such as Approved over a colored dot when meaning matters.',
    'Use editable chips when people add or revise their own labels. Use selectable chips when they choose from a defined set of options.',
  ],
  angular: [
    'Apply DsyBadge to a span or use the component wrapper for a passive label. Import DsyChips from the same entry point for entry or selection.',
    'Bind DsyChips with [(value)] or a Signal Forms field. The value holds entered labels or selected option IDs. Use minLength in your schema to require a minimum number of tags.',
  ],
  styling: [
    'Appearance follows the active daisyUI theme. Use application utilities for spacing, layout and responsive sizing; keep disabled, hidden and inert safeguards. Match the library prefix provider to the CSS prefix configuration.',
    'Projected content accepts application classes and native semantics. Use the component inputs for supported variants and theme tokens for consistent colors, radii and density.',
    'DsyChips renders each item with DsyBadge. Style the badges with chipClass and the entry input with inputClass.',
  ],
  accessibility: [
    'Visible text should communicate the meaning without color. Announce changing counts through an appropriate application live region only when useful.',
    'Provide a label with DsyFormField or aria-label. In entry mode, Enter adds or saves a chip and Escape cancels an edit. Selection mode uses checkboxes by default and radios for single selection.',
  ],
  apiNotes: [
    {
      name: 'mode',
      description: 'Choose entry for editable labels or selection for predefined options.',
    },
    {
      name: 'options',
      description: 'Selection metadata with unique value keys, labels and optional disabled flags.',
    },
  ],
  files: [
    {
      path: 'badge-example.ts',
      language: 'typescript',
      content:
        'import { Component } from \'@angular/core\';\nimport { DsyBadge } from \'@ngx-daisy/cdk/badge\';\n\n@Component({\n  selector: \'app-badge-example\',\n  imports: [DsyBadge],\n  template: `\n    <span dsyBadge color="success" variant="soft">Approved</span>\n    <span dsyBadge variant="outline">12 tasks</span>\n  `,\n})\nexport class BadgeUsageExample {}\n',
    },
    {
      path: 'project-tags.ts',
      language: 'typescript',
      content: `import { Component, signal } from '@angular/core';
import { form, FormField, minLength } from '@angular/forms/signals';
import { DsyChips } from '@ngx-daisy/cdk/badge';
import { DsyError, DsyFormField } from '@ngx-daisy/cdk/form-field';

@Component({
  selector: 'app-project-tags',
  imports: [DsyChips, DsyError, DsyFormField, FormField],
  template: \`
    <dsy-form-field label="Project tags">
      <dsy-chips [formField]="fields.tags" />
      @if (fields.tags().getError('minLength')?.message; as error) {
        <dsy-error>{{ error }}</dsy-error>
      }
    </dsy-form-field>
  \`,
})
export class ProjectTags {
  readonly project = signal({ tags: ['Design'] as readonly string[] });
  readonly fields = form(this.project, (path) => {
    minLength(path.tags, 1, { message: 'Add at least one tag.' });
  });
}
`,
    },
  ],
} satisfies ComponentDocumentationContent;
