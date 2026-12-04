import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'list',
  entryPoint: '@ngx-daisy/cdk/list',
  summary: 'Present repeated content and navigable hierarchies in native list rows.',
  usage: [
    'Use an ordered list when the sequence matters. Keep the main label, metadata, and description in a consistent order across rows.',
    'Add dsyTree to a dsyList when people need to open nested branches and choose items. Mark navigation-only folders as nonselectable.',
  ],
  angular: [
    'Render collections with Angular @for and stable item identities. Place any row action on a native button or link inside the list item.',
    'DsyTree adds selection and expansion to the same list. Give each DsyTreeItem a unique value and label. Give it the tree or its enclosing DsyTreeGroup as parent.',
  ],
  styling: [
    'Apply dsyListGrow to the direct child that needs the remaining row width. Put dsyListWrap on a separate direct child to move supporting content to a new line.',
    'A tree item uses an inner div with dsyListRow for its label and decorations. Set indent to change the indentation of each nested group.',
  ],
  accessibility: [
    'Keep native li semantics and place ordinary list actions on buttons or links. Give the tree an accessible name and provide a label for each tree item.',
    'Arrow keys move between visible tree items and open or close branches. Enter and Space select items. Groups follow the expansion state of their owner.',
  ],
  apiNotes: [
    {
      name: 'value',
      description: 'Two-way array of selected item values. Set multi to enable multiple selection.',
    },
    {
      name: 'expanded',
      description: 'Two-way state for one branch. Its nested group is rendered when it opens.',
    },
    {
      name: 'selectable',
      description: 'Whether the item can be selected. Leave false on folders that only expand.',
    },
    {
      name: 'parent / ownedBy',
      description:
        'Connect each item to its tree or group and connect each group to the item that owns it.',
    },
  ],
  files: [
    {
      path: 'list-example.ts',
      language: 'typescript',
      content:
        "import { Component } from '@angular/core';\nimport { DsyList, DsyListRow, DsyListGrow, DsyListWrap } from '@ngx-daisy/cdk/list';\n\n@Component({\n  selector: 'app-list-example',\n  imports: [DsyList, DsyListRow, DsyListGrow, DsyListWrap],\n  template: `\n    <ul dsyList>\n      <li dsyListRow>\n        <span>01</span>\n        <div dsyListGrow dsyListWrap>Project kickoff</div>\n        <time datetime=\"2026-10-20\">October 20</time>\n      </li>\n    </ul>\n  `,\n})\nexport class ListUsageExample {}\n",
    },
    {
      path: 'tree-example.ts',
      language: 'typescript',
      content: `import { Component, signal } from '@angular/core';
import { DsyList, DsyListRow, DsyTree, DsyTreeGroup, DsyTreeItem } from '@ngx-daisy/cdk/list';

@Component({
  selector: 'app-tree-example',
  imports: [DsyList, DsyListRow, DsyTree, DsyTreeGroup, DsyTreeItem],
  template: \`
    <ul dsyList dsyTree #tree="dsyTree" aria-label="Project files" [(value)]="selectedFiles">
      <li dsyTreeItem #folder="dsyTreeItem" [parent]="tree" value="planning"
        label="Planning" [selectable]="false">
        <div dsyListRow>Planning</div>
        <ul dsyList role="group">
          <ng-template dsyTreeGroup #group="dsyTreeGroup" [ownedBy]="folder">
            <li dsyTreeItem [parent]="group" value="schedule" label="Release schedule">
              <div dsyListRow>Release schedule</div>
            </li>
          </ng-template>
        </ul>
      </li>
    </ul>
  \`,
})
export class TreeUsageExample {
  readonly selectedFiles = signal<string[]>([]);
}
`,
    },
  ],
} satisfies ComponentDocumentationContent;
