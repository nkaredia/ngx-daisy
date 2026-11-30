import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'modal',
  entryPoint: '@ngx-daisy/cdk/modal',
  summary: 'Present a focused task or decision while temporarily isolating the rest of the page.',
  usage: [
    'Use a dialog for a bounded task, not routine navigation. Compose a title, body and actions. If disableClose blocks backdrop and Escape dismissal, always provide an explicit close action.',
    'Use DsyDialog when another component owns the task. Pass the current data when opening it and apply the result once it closes.',
  ],
  angular: [
    'Use the opened model or open(), close(result) and toggle(). The closed event reports the result after an opened dialog closes. Projected content remains mounted while hidden. Place the modal outside transformed or contained ancestors that would change fixed positioning.',
    'Declare readonly dialog = injectDsyDialogRef<Data, Result>() on the opened component. Read its data property and call close(result) from an action. The caller receives the inferred result through afterClosed(). Dismissal returns undefined.',
    'Pass origin for theme inheritance and focus restoration. Pass viewContainerRef to use providers from the caller and close the dialog when its owning view is destroyed.',
  ],
  styling: [
    'Appearance follows the active daisyUI theme. Use application utilities for spacing, layout and responsive sizing; keep disabled, hidden and inert safeguards. Match the library prefix provider to the CSS prefix configuration.',
    'panelClass and backdropClass style the internal surfaces. width is a CSS length. Preserve hidden/inert, disabled states, motion preferences and modal stacking safeguards.',
  ],
  accessibility: [
    'Associate aria-labelledby with a visible title and optionally aria-describedby with instructions. Focus stays inside the top modal, background content is inert and closing restores focus. Choose alertdialog only for an urgent decision.',
  ],
  apiNotes: [
    {
      name: 'closed',
      description:
        'Emits the optional result after closure. Backdrop/Escape dismissal has no result.',
    },
    {
      name: 'close(result?, { restoreFocus? })',
      description:
        'Pass restoreFocus: false when the application intentionally moves focus, such as after routing.',
    },
    {
      name: 'DsyDialog.open(component, config)',
      description:
        'Creates the component in a modal and infers data and result types from its dialog reference.',
    },
    {
      name: 'DsyDialogRef.afterClosed()',
      description:
        'Emits the close result once and completes. Cancel, Escape and backdrop dismissal yield undefined.',
    },
  ],
  files: [
    {
      path: 'modal-example.ts',
      language: 'typescript',
      content:
        'import { Component, signal } from \'@angular/core\';\nimport {\n  DsyModal,\n  DsyModalTitle,\n  DsyModalContent,\n  DsyModalActions,\n  DsyModalClose,\n} from \'@ngx-daisy/cdk/modal\';\n\n@Component({\n  selector: \'app-modal-example\',\n  imports: [DsyModal, DsyModalTitle, DsyModalContent, DsyModalActions, DsyModalClose],\n  template: `\n    <button type="button" (click)="dialog.open()">Create project</button>\n    <dsy-modal\n      #dialog\n      aria-labelledby="new-project-title"\n      (closed)="result.set($event)"\n    >\n      <h3 dsyModalTitle id="new-project-title">Create a project</h3>\n      <p dsyModalContent>Ready to create a shared workspace?</p>\n      <div dsyModalActions>\n        <button dsyModalClose="cancelled" type="button">Cancel</button>\n        <button dsyModalClose="created" type="button">Create</button>\n      </div>\n    </dsy-modal>\n  `,\n})\nexport class ModalUsageExample {\n  readonly result = signal<unknown>(null);\n}\n',
    },
    {
      path: 'component-dialog-example.ts',
      language: 'typescript',
      content: `import { Component, inject, signal, ViewContainerRef } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import {
  DsyDialog,
  DsyModalActions,
  DsyModalContent,
  DsyModalTitle,
  injectDsyDialogRef,
} from '@ngx-daisy/cdk/modal';

type ArchiveData = { projectId: string; name: string };
type ArchiveResult = { projectId: string };

@Component({
  selector: 'app-archive-dialog',
  imports: [DsyButton, DsyModalActions, DsyModalContent, DsyModalTitle],
  template: \`
    <h3 dsyModalTitle>Archive project</h3>
    <p dsyModalContent>Archive {{ dialog.data.name }}?</p>
    <div dsyModalActions>
      <button dsyButton cdkFocusInitial (click)="dialog.close()">Cancel</button>
      <button dsyButton (click)="dialog.close({ projectId: dialog.data.projectId })">
        Archive project
      </button>
    </div>
  \`,
})
class ArchiveDialog {
  readonly dialog = injectDsyDialogRef<ArchiveData, ArchiveResult>();
}

@Component({
  selector: 'app-archive-example',
  imports: [DsyButton],
  template: \`
    <button dsyButton aria-haspopup="dialog" (click)="archive($event)">Archive project</button>
    <p role="status">{{ status() }}</p>
  \`,
})
export class ArchiveExample {
  private readonly dialogs = inject(DsyDialog);
  private readonly viewContainerRef = inject(ViewContainerRef);
  protected readonly status = signal('');

  protected archive(event: Event) {
    this.dialogs.open(ArchiveDialog, {
      data: { projectId: 'delivery', name: 'Delivery redesign' },
      ariaLabel: 'Archive project',
      origin: event.currentTarget as HTMLButtonElement,
      viewContainerRef: this.viewContainerRef,
    }).afterClosed().subscribe((result) => {
      if (result) this.status.set('Archived ' + result.projectId);
    });
  }
}
`,
    },
  ],
} satisfies ComponentDocumentationContent;
