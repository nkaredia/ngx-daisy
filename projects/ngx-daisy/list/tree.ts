import { Tree, TreeItem, TreeItemGroup } from '@angular/aria/tree';
import { Directive, input } from '@angular/core';

/** Adds hierarchical interaction to a native DsyList. */
@Directive({
  selector: 'ul[dsyList][dsyTree], ol[dsyList][dsyTree]',
  exportAs: 'dsyTree',
  host: {
    class: 'dsy-tree',
    '[style.--dsy-tree-indent]': 'indent()',
  },
})
export class DsyTree<T> extends Tree<T> {
  /** CSS distance to indent each level. */
  readonly indent = input<string>();
}

@Directive({
  selector: 'li[dsyTreeItem]',
  exportAs: 'dsyTreeItem',
  host: {
    class: 'dsy-tree-item',
    '[attr.aria-label]': 'label() ?? null',
  },
})
export class DsyTreeItem<T> extends TreeItem<T> {}

@Directive({ selector: 'ng-template[dsyTreeGroup]', exportAs: 'dsyTreeGroup' })
export class DsyTreeGroup<T> extends TreeItemGroup<T> {}
