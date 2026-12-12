# Modal

See the [Actions integration and API guide](../../../docs/actions.md#modal) for composition, inputs, accessibility and customization.

## Open a component from code

Import `DsyDialog` and `injectDsyDialogRef` from `@ngx-daisy/cdk/modal`. Declare the dialog's data and result on its `dialog` property. The service uses that property to check the data passed to `open()` and infer the result type.

```ts
import { Component } from '@angular/core';
import { injectDsyDialogRef } from '@ngx-daisy/cdk/modal';

@Component({
  template: `
    <p>Archive {{ dialog.data.name }}?</p>
    <button type="button" (click)="dialog.close()">Cancel</button>
    <button type="button" (click)="confirm()">Archive</button>
  `,
})
export class ArchiveDialog {
  readonly dialog = injectDsyDialogRef<{ id: string; name: string }, { archivedId: string }>();

  confirm(): void {
    this.dialog.close({ archivedId: this.dialog.data.id });
  }
}
```

In the opener, inject `DsyDialog` and call it with the component and its data.

```ts
const ref = this.dialogs.open(ArchiveDialog, {
  data: { id: project.id, name: project.name },
  ariaLabel: 'Archive project',
  origin: archiveButton,
  viewContainerRef: this.viewContainerRef,
});

ref.afterClosed().subscribe((result) => {
  if (result) this.markArchived(result.archivedId);
});
```

`afterClosed()` emits one value and completes after the dialog is removed. Escape, backdrop dismissal, `dsyModalClose`, and `close()` without a result emit `undefined`. Late subscribers receive the same result. Use `dialog.close(result)` for type-checked results. A component that takes no data can declare `injectDsyDialogRef<undefined, Result>()` and omit the `data` option.

- Set `ariaLabel` or `ariaLabelledBy` for the accessible name. `ariaDescribedBy` can reference a short description.
- Pass `origin` to restore focus to an explicit opener and inherit theme tokens from it. By default, the dialog uses the active element and the modal restores focus to its previous target.
- Pass the opener's `ViewContainerRef` to inherit its Angular providers and dispose the dialog when that view is destroyed. A dialog opened without an owner is scoped to the application.
- Configure appearance with `placement`, `width`, `panelClass`, and `backdropClass`. `disableClose` disables Escape and backdrop dismissal. Provide an explicit close action in the dialog content.
- The default panel is capped at 32rem. An explicit `width` such as `56rem` replaces that cap and leaves a 1rem gutter on each side on narrow screens. Use `panelClass` to customize the maximum width.

The demo is on `/modals`. See the [WAI modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) for guidance on naming and initial focus.

## daisyUI alignment

Default scale and timing now follow daisyUI's 0.95 scale/300ms transition, and panel height is no longer arbitrarily capped below the viewport. CDK modal focus, inertness, nesting, Escape and scroll locking are retained.
