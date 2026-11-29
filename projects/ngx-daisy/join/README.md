# @ngx-daisy/cdk/join

Standalone Angular join groups with daisyUI appearance. See the [component guide](../../../docs/remaining-components.md) for imports, APIs, examples and behavior. Showcase: `/joins`.

## Opt-in command toolbar

For a group of related commands, import `Toolbar` and `ToolbarWidget` from `@angular/aria/toolbar` alongside `DsyJoin`, `DsyJoinItem` and `DsyButton`. Add `ngToolbar` to the Join host and `ngToolbarWidget` to each native button. The Join directives still supply the daisyUI classes and shared edges.

```html
<dsy-join ngToolbar aria-label="Document commands" [softDisabled]="false">
  <button dsyButton dsyJoinItem ngToolbarWidget type="button" (click)="preview()">Preview</button>
  <button
    dsyButton
    dsyJoinItem
    ngToolbarWidget
    type="button"
    [loading]="saving()"
    [disabled]="saving()"
    (click)="save()"
  >
    Save
  </button>
</dsy-join>
```

Tab enters the toolbar at its current command. Arrow keys move focus, and Enter or Space activates the focused button. Set `orientation="vertical"` on a vertical group to use Up and Down. With `softDisabled` set to `false`, navigation skips disabled commands. Include the loading condition in `disabled` so Angular Aria can account for it. Give toggle commands an `aria-pressed` state.

Use plain Join for search forms or other grouped fields that use ordinary Tab navigation. See the [Angular Aria Toolbar guide](https://angular.dev/guide/aria/toolbar).
