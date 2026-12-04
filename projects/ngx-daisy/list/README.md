# @ngx-daisy/cdk/list

Standalone Angular list family with daisyUI styling. See the [Data Display guide](../../../docs/data-display.md) for exports, examples, behavior and customization.

## Tree navigation

Add `DsyTree` to the same `dsyList` host to give a nested list expansion, focus management and optional selection. Use `DsyTreeItem` on each `li` and give it a stable, unique `value` and a `label`. Put `dsyListRow` on a `div` inside the item so the row layout applies to the label and its icons while the nested group stays below it. Import `DsyList`, `DsyListRow`, `DsyTree`, `DsyTreeItem` and `DsyTreeGroup` from `@ngx-daisy/cdk/list`.

```html
<ul dsyList dsyTree #tree="dsyTree" aria-label="Project files" [(value)]="selectedFiles">
  <li
    dsyTreeItem
    #folder="dsyTreeItem"
    [parent]="tree"
    value="planning"
    label="Planning"
    [selectable]="false"
  >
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
```

`value` is the array of selected item IDs, even in single-selection mode. Use `multi` to select multiple items, `disabled` to disable the tree or an item, and `[selectable]="false"` on folders that only expand. An item can bind `[(expanded)]` when the app owns expansion state. A group renders its children when its owner expands. Use `preserveContent` on the owner to retain the group's view after it first opens. Set `indent` to a CSS length, or customize `--dsy-tree-indent` on the tree host. The default is `1rem` per level.

Arrow keys move through visible items and open or close branches. Home and End move to the first and last visible item. Enter and Space select a selectable item. Use plain lists for collections without hierarchy and use `DsyAccordion` or `DsyCollapse` for independent panels. [Angular Aria Tree](https://angular.dev/guide/aria/tree)
