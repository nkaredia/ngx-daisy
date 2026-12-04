import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'badge',
  entryPoint: '@ngx-daisy/cdk/badge',
  summary:
    'Show concise labels beside related content. Use chips for labels people can edit or select.',
  usage: [
    'Keep badges close to the item they describe, such as an approval state beside a release task. Spell out the state with a word such as Approved or Blocked.',
    'Use editable chips when people add or revise their own labels. Use selectable chips when they choose from a defined set of options.',
  ],
  angular: [
    'Apply DsyBadge to a span or use the component wrapper for a passive label. Import DsyChips from the same entry point for entry or selection.',
    'Bind DsyChips with [(value)] or a Signal Forms field. The value holds entered labels or selected option IDs. Use minLength in your schema to require a minimum number of tags.',
  ],
  styling: [
    'Badge colors follow the active daisyUI theme. Use color to reinforce meaning, such as success for Approved and error for Blocked.',
    'Set variant to change the emphasis and size to match the surrounding text. Use application utilities on the surrounding layout to let badges wrap at narrow widths.',
    'DsyChips renders each item with DsyBadge. Style the badges with chipClass and the entry input with inputClass.',
  ],
  accessibility: [
    'Use passive text for a badge and keep it out of the tab order. When a status change needs an announcement, use an application-owned live region.',
    'Give DsyChips a label with DsyFormField or aria-label. In entry mode, Enter adds or saves a chip and Escape cancels an edit. Selection mode uses checkboxes by default and radios for single selection.',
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
