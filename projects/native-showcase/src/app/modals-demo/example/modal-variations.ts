import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyModal } from '@ngx-daisy/native/modal';

@Component({
  selector: 'app-native-modal-variations',
  standalone: true,
  imports: [DsyButton, DsyModal],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout>
      <StackLayout class="bg-base-200 rounded-box p-5 mb-5">
        <Label
          text="Create something great"
          class="text-xl font-semibold mb-3"
          textWrap="true"
          accessibilityRole="header"
        ></Label>
        <Label
          text="Give your next idea a home. Start with a ready-to-use workspace for your team."
          class="opacity-75 mb-4"
          textWrap="true"
        ></Label>
        <StackLayout class="bg-base-100 rounded-box p-4 mb-4">
          <Label text="Your workspace includes" class="font-semibold mb-2"></Label>
          <Label
            text="Project board · Shared notes · Team updates"
            class="opacity-75"
            textWrap="true"
          ></Label>
        </StackLayout>
        <Button
          dsyButton
          text="Create project"
          dsyColor="secondary"
          dsyLayout="block"
          (pressed)="createProject.open()"
        ></Button>
        <ng-template
          dsyModal
          #createProject="dsyModal"
          label="Create a new project"
          (closed)="
            select(
              $event === 'created' ? 'Created ' + projectName().trim() + '.' : 'Creation cancelled.'
            )
          "
          let-dialog
        >
          <Label
            text="Bring your next idea to life"
            class="text-[24px] font-bold mb-3"
            textWrap="true"
            accessibilityRole="header"
          ></Label>
          <Label
            text="Set up a shared space for plans, notes and all the little things that move a project forward."
            class="opacity-75 mb-5"
            textWrap="true"
          ></Label>
          <Label text="PROJECT NAME" class="text-xs font-semibold opacity-60 mb-2"></Label>
          <TextField
            [text]="projectName()"
            (textChange)="projectName.set($any($event).value)"
            hint="e.g. Summer collection"
            accessibilityLabel="Project name"
            class="bg-base-200 rounded-box p-3 mb-5"
          ></TextField>
          <Label
            text="START WITH THE ESSENTIALS"
            class="text-xs font-semibold opacity-60 mb-3"
          ></Label>
          <StackLayout class="bg-base-200 rounded-box p-4 mb-5">
            <Label text="Team workspace" class="font-semibold mb-2"></Label>
            <Label
              text="A project board, shared notes and a place to celebrate progress."
              class="opacity-75"
              textWrap="true"
            ></Label>
            <GridLayout columns="*, auto" marginTop="16">
              <Label text="Private project" verticalAlignment="middle"></Label>
              <Switch
                col="1"
                [checked]="privateProject()"
                (checkedChange)="privateProject.set($any($event).value)"
                accessibilityLabel="Private project"
              ></Switch>
            </GridLayout>
            <Label
              [text]="
                privateProject()
                  ? 'Only invited teammates can see this project.'
                  : 'Everyone in your workspace can discover this project.'
              "
              class="opacity-60 text-sm mt-2"
              textWrap="true"
            ></Label>
          </StackLayout>
          <GridLayout columns="*, auto" class="mb-3">
            <Label text="Starter plan" class="font-semibold"></Label>
            <Label col="1" text="Free" class="text-success font-semibold"></Label>
          </GridLayout>
          <Label
            text="Invite your team after setup. You can change these settings anytime."
            class="opacity-60 text-sm mb-4"
            textWrap="true"
          ></Label>
          <Button
            dsyButton
            text="Create workspace"
            [disabled]="!projectName().trim()"
            dsyColor="primary"
            dsyLayout="block"
            margin="4"
            (pressed)="dialog.close('created')"
          ></Button>
          <Button
            dsyButton
            text="Maybe later"
            variant="ghost"
            dsyLayout="block"
            margin="4"
            (pressed)="dialog.close('cancel')"
          ></Button>
        </ng-template>
      </StackLayout>
      <Label
        [text]="message()"
        class="text-center opacity-75 mb-5"
        textWrap="true"
        accessibilityLiveRegion="polite"
      ></Label>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeModalVariations {
  protected readonly message = signal('Your workspace is up to date.');
  protected readonly projectName = signal('Summer collection');
  protected readonly privateProject = signal(true);

  protected select(message: string): void {
    this.message.set(message);
  }
}
