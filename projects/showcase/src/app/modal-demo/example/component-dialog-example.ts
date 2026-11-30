import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  ViewContainerRef,
  ViewEncapsulation,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyInput } from '@ngx-daisy/cdk/input';
import {
  DsyDialog,
  DsyModalActions,
  DsyModalContent,
  DsyModalTitle,
  injectDsyDialogRef,
} from '@ngx-daisy/cdk/modal';

type RenameProjectData = { currentName: string };
type RenameProjectResult = { name: string };

@Component({
  selector: 'demo-rename-project-dialog',
  imports: [DsyButton, DsyInput, DsyModalActions, DsyModalContent, DsyModalTitle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <h3 dsyModalTitle>Rename project</h3>
    <form dsyModalContent (submit)="save($event)">
      <label class="grid gap-2">
        Project name
        <input
          #nameInput
          dsyInput
          type="text"
          class="w-full"
          cdkFocusInitial
          required
          [value]="name()"
          (input)="name.set(nameInput.value)"
        />
      </label>
      <div dsyModalActions>
        <button dsyButton variant="ghost" (click)="dialog.close()">Cancel</button>
        <button dsyButton type="submit" color="primary" [disabled]="!name().trim()">
          Save name
        </button>
      </div>
    </form>
  `,
})
class RenameProjectDialog {
  readonly dialog = injectDsyDialogRef<RenameProjectData, RenameProjectResult>();
  protected readonly name = signal(this.dialog.data.currentName);

  protected save(event: SubmitEvent): void {
    event.preventDefault();
    const name = this.name().trim();
    if (name) this.dialog.close({ name });
  }
}

@Component({
  selector: 'demo-component-dialog-example',
  imports: [DsyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <button dsyButton aria-haspopup="dialog" (click)="rename($event)">Rename project</button>
    <p class="mt-3 text-sm" role="status">
      Current project <strong>{{ name() }}</strong>
    </p>
  `,
})
export class ComponentDialogExample {
  private readonly dialogs = inject(DsyDialog);
  private readonly viewContainerRef = inject(ViewContainerRef);
  protected readonly name = signal('Delivery redesign');

  protected rename(event: Event): void {
    this.dialogs
      .open(RenameProjectDialog, {
        data: { currentName: this.name() },
        ariaLabel: 'Rename project',
        origin: event.currentTarget as HTMLButtonElement,
        viewContainerRef: this.viewContainerRef,
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) this.name.set(result.name);
      });
  }
}
