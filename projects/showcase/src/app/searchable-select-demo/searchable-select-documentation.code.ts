import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'searchable-select',
  entryPoint: '@ngx-daisy/cdk/searchable-select',
  summary: 'Search a list and select one value.',
  usage: [
    'Use Searchable Select when people must choose one option from a list long enough to benefit from a search field.',
    'Give each option a unique string value and a readable label. Typing filters labels by a case-insensitive substring match. A disabled option can appear in results and is skipped during keyboard navigation.',
    'The selected label appears in the field. Only choosing an enabled option commits a new value. Dismissing the list restores the selected label.',
  ],
  angular: [
    'Bind [(value)] to a string ID or null. In a Signal Form, use [formField] and define validation in the form schema. A form reset to null clears the selection.',
    'Use DsyFormField to associate the visible label, hints, and errors. Listen for (optionSelected) to respond to a choice.',
  ],
  styling: [
    'The field and popup inherit their daisyUI theme. Pass classes through inputClass and panelClass to style each part.',
    'Use placeholder for an empty selection and emptyText for a search with no matching choices.',
  ],
  accessibility: [
    'Give the input a visible label. Type to filter or use the arrow keys to browse, then press Enter to choose the highlighted option. Escape closes the list and restores the selected label. Tab leaves the field.',
    'Keyboard navigation keeps focus on the input. Select labels that identify each choice clearly, even when the app stores a short ID.',
  ],
  apiNotes: [
    {
      name: 'value',
      description: 'The chosen option’s string value, or null for an empty selection.',
    },
    {
      name: 'options',
      description: 'Choices with a unique value, a visible label, and an optional disabled flag.',
    },
    { name: 'optionSelected', description: 'Emits the value of the option the user chooses.' },
  ],
  files: [
    {
      path: 'workspace-picker.ts',
      language: 'typescript',
      content: `import { Component, signal } from '@angular/core';
import { DsyFormField } from '@ngx-daisy/cdk/form-field';
import { DsySearchableSelect } from '@ngx-daisy/cdk/searchable-select';

@Component({
  selector: 'app-workspace-picker',
  imports: [DsySearchableSelect, DsyFormField],
  template: \`
    <dsy-form-field label="Workspace">
      <dsy-searchable-select
        [(value)]="workspaceId"
        [options]="workspaces"
        placeholder="Search workspaces"
      />
    </dsy-form-field>
  \`,
})
export class WorkspacePicker {
  readonly workspaceId = signal<string | null>('ws-ops');
  readonly workspaces = [
    { value: 'ws-ops', label: 'Operations' },
    { value: 'ws-research', label: 'Research' },
  ];
}
`,
    },
  ],
} satisfies ComponentDocumentationContent;
