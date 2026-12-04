import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import {
  LucideChevronDown,
  LucideChevronRight,
  LucideFileText,
  LucideFolder,
} from '@lucide/angular';
import { DsyList, DsyListRow, DsyTree, DsyTreeGroup, DsyTreeItem } from '@ngx-daisy/cdk/list';

interface ProjectFile {
  readonly id: string;
  readonly name: string;
  readonly children?: readonly ProjectFile[];
  readonly expanded?: boolean;
}

@Component({
  selector: 'demo-list-tree-example',
  imports: [
    DsyList,
    DsyListRow,
    DsyTree,
    DsyTreeGroup,
    DsyTreeItem,
    LucideChevronDown,
    LucideChevronRight,
    LucideFileText,
    LucideFolder,
    NgTemplateOutlet,
  ],
  host: { class: 'block w-full' },
  templateUrl: './tree-example.html',
  styleUrl: './tree-example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TreeExample {
  readonly values = input<readonly [{ readonly indent?: string }?]>([]);
  protected readonly selected = signal<string[]>(['overview']);
  protected readonly indent = computed(() => this.values()[0]?.indent);
  protected readonly files: readonly ProjectFile[] = [
    {
      id: 'planning',
      name: 'Planning',
      expanded: true,
      children: [
        { id: 'overview', name: 'Project overview' },
        { id: 'schedule', name: 'Release schedule' },
      ],
    },
    {
      id: 'research',
      name: 'Research',
      children: [
        { id: 'notes', name: 'Interview notes' },
        { id: 'findings', name: 'Key findings' },
      ],
    },
    { id: 'handoff', name: 'Handoff checklist' },
  ];
}
