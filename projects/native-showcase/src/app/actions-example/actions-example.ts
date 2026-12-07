import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
  input,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { NativeScriptCommonModule } from '@nativescript/angular';
import { DsyIcon } from '@ngx-daisy/native/icon';
import { UserPlus, Link, Star, Archive, Plus } from 'lucide';
import { DsyButtonIcon } from '@ngx-daisy/native/control-icon';
import { lucideArtwork } from '../icons/svg-artwork';
import { DsyButton } from '@ngx-daisy/native/button';
import {
  DsyDropdown,
  DsyDropdownTrigger,
  DsyDropdownContent,
  DsyDropdownItem,
} from '@ngx-daisy/native/dropdown';
import { DsyFab, DsyFabTrigger, DsyFabAction, DsyFabClose } from '@ngx-daisy/native/fab';
import { DsySwap } from '@ngx-daisy/native/swap';
import {
  DsyThemeController,
  type DsyThemeControllerChange,
} from '@ngx-daisy/native/theme-controller';
import { DsyTheme, DSY_DARK_THEME, DSY_LIGHT_THEME } from '@ngx-daisy/native/theme';
@Component({
  selector: 'dsy-native-actions-example',
  standalone: true,
  imports: [
    NativeScriptCommonModule,
    FormField,
    DsyButton,
    DsyButtonIcon,
    DsyIcon,
    DsyDropdown,
    DsyDropdownTrigger,
    DsyDropdownContent,
    DsyDropdownItem,
    DsyFab,
    DsyFabTrigger,
    DsyFabAction,
    DsyFabClose,
    DsySwap,
    DsyThemeController,
    DsyTheme,
  ],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout>
      <Label
        text="Your workspace, in motion"
        class="text-[26px] font-bold mb-2"
        textWrap="true"
      ></Label>
      <Label
        text="Native actions with the same design language. Open a menu, create a project, or tune your preferences."
        class="opacity-75 mb-5"
        textWrap="true"
      ></Label>
      @if (family() === 'dropdowns') {
        <StackLayout class="bg-base-200 rounded-box p-5 mb-5">
          <Label
            text="Weekend essentials"
            class="text-xl font-semibold mb-3"
            accessibilityRole="header"
          ></Label>
          <Label
            text="A little planning. A great escape."
            class="opacity-75 mb-4"
            textWrap="true"
          ></Label>
          <GridLayout columns="*, auto" class="bg-base-100 rounded-box p-4 mb-4">
            <StackLayout>
              <Label text="Summer collection" class="font-semibold"></Label>
              <Label text="8 of 12 tasks complete" class="opacity-60 mt-1"></Label>
            </StackLayout>
            <Label col="1" text="Active" class="text-success" verticalAlignment="middle"></Label>
          </GridLayout>
          <Label
            text="Maya, Alex and you · Updated today"
            class="opacity-60 mb-4"
            textWrap="true"
          ></Label>
          <StackLayout dsyDropdown label="Project actions" [panelWidth]="320" [maxHeight]="440">
            <Button
              dsyButton
              dsyDropdownTrigger
              text="Manage project"
              dsyColor="primary"
              dsyLayout="block"
            ></Button>
            <ng-template dsyDropdownContent>
              <GridLayout columns="*, auto" class="bg-base-200 rounded-box p-3 mb-2">
                <StackLayout
                  ><Label text="Summer collection" class="font-semibold"></Label
                  ><Label text="Shared workspace" class="text-xs opacity-60 mt-1"></Label
                ></StackLayout>
                <Label
                  col="1"
                  text="Team"
                  class="text-xs text-primary"
                  verticalAlignment="middle"
                ></Label>
              </GridLayout>
              <GridLayout
                dsyDropdownItem
                columns="28, *"
                label="Invite teammates"
                description="Create an invitation for your team"
                class="mb-1"
                (triggered)="select('An invitation link is ready to share.')"
              >
                <GridLayout dsyIcon [size]="20" dsyColor="primary" verticalAlignment="middle"
                  ><AppSvgIcon [artwork]="menuIcons.invite" accessible="false"></AppSvgIcon
                ></GridLayout>
                <StackLayout col="1"
                  ><Label text="Invite teammates" class="font-semibold"></Label
                  ><Label
                    text="Bring your team into the project"
                    class="text-xs opacity-60 mt-1"
                    textWrap="true"
                  ></Label
                ></StackLayout>
              </GridLayout>
              <GridLayout
                dsyDropdownItem
                columns="28, *"
                label="Copy project link"
                description="Share a direct link to this workspace"
                class="mb-1"
                (triggered)="select('Demo: project link selected.')"
              >
                <GridLayout dsyIcon [size]="20" verticalAlignment="middle"
                  ><AppSvgIcon [artwork]="menuIcons.link" accessible="false"></AppSvgIcon
                ></GridLayout>
                <StackLayout col="1"
                  ><Label text="Copy project link"></Label
                  ><Label
                    text="Share this workspace in a message"
                    class="text-xs opacity-60 mt-1"
                    textWrap="true"
                  ></Label
                ></StackLayout>
              </GridLayout>
              <Button
                dsyButton
                dsyDropdownItem
                text="Duplicate project"
                variant="ghost"
                dsyLayout="block"
                (triggered)="select('Project duplicated.')"
              ></Button>
              <GridLayout
                dsyDropdownItem
                columns="28, *, auto"
                label="Add to favorites"
                (triggered)="select('Project added to favorites.')"
              >
                <GridLayout dsyIcon [size]="20" verticalAlignment="middle"
                  ><AppSvgIcon [artwork]="menuIcons.favorite" accessible="false"></AppSvgIcon
                ></GridLayout>
                <Label col="1" text="Add to favorites" verticalAlignment="middle"></Label>
                <Label
                  col="2"
                  text="Quick access"
                  class="text-xs text-primary"
                  verticalAlignment="middle"
                ></Label>
              </GridLayout>
              <GridLayout
                dsyDropdownItem
                columns="28, *"
                label="Archive project"
                disabled
                destructive
              >
                <GridLayout dsyIcon [size]="20" verticalAlignment="middle"
                  ><AppSvgIcon [artwork]="menuIcons.archive" accessible="false"></AppSvgIcon
                ></GridLayout>
                <Label col="1" text="Archive project" verticalAlignment="middle"></Label>
              </GridLayout>
              <Label
                text="Changes apply to this workspace only."
                class="text-xs opacity-50 p-2"
                textWrap="true"
              ></Label>
            </ng-template>
          </StackLayout>
        </StackLayout>
      }
      @if (family() === 'fabs') {
        <StackLayout class="bg-base-200 rounded-box p-5 mb-5">
          <Label
            text="Quick create"
            class="text-xl font-semibold mb-3"
            accessibilityRole="header"
          ></Label>
          <Label
            text="A speed dial inside a native layout. Place it over your screen using GridLayout in your app."
            class="opacity-75 mb-3"
            textWrap="true"
          ></Label>
          <StackLayout dsyFab horizontalAlignment="right">
            <Button
              dsyButton
              dsyFabAction
              text="New note"
              variant="soft"
              dsyColor="primary"
              (triggered)="select('New note started.')"
            ></Button>
            <Button
              dsyButton
              dsyFabAction
              text="New folder"
              variant="soft"
              dsyColor="primary"
              (triggered)="select('New folder created.')"
            ></Button>
            <Button dsyButton dsyFabClose text="Cancel" variant="ghost"></Button>
            <Button
              dsyButton
              dsyFabTrigger
              text=""
              [dsyControlIcon]="createIcon"
              shape="circle"
              dsyColor="primary"
              accessibilityLabel="Toggle quick create"
            ></Button>
          </StackLayout>
        </StackLayout>
      }
      @if (family() === 'swaps') {
        <StackLayout class="bg-base-200 rounded-box p-5 mb-5">
          <Label
            text="Stay in the loop"
            class="text-xl font-semibold mb-3"
            accessibilityRole="header"
          ></Label>
          <Label text="Signal Forms owns this preference." class="opacity-75 mb-3"></Label>
          <Button
            dsySwap
            [formField]="preferenceForm.sound"
            label="Notification sounds"
            onText="Sound on"
            offText="Sound off"
            dsyColor="primary"
          ></Button>
          <Label
            [text]="preferences().sound ? 'You will hear updates.' : 'Quiet mode is enabled.'"
            class="mt-3 opacity-75"
            textWrap="true"
          ></Label>
        </StackLayout>
      }
      @if (family() === 'theme-controllers') {
        <StackLayout
          [dsyTheme]="localTheme()"
          class="bg-base-200 text-base-content rounded-box p-5 mb-5"
        >
          <Label
            text="Make yourself at home"
            class="text-xl font-semibold mb-3"
            accessibilityRole="header"
          ></Label>
          <GridLayout columns="*, auto">
            <Label text="Dark appearance" verticalAlignment="middle"></Label>
            <Switch
              col="1"
              [dsyThemeController]="darkTheme"
              [checked]="localDark()"
              label="Dark appearance in this card"
              (changed)="setTheme($event)"
            ></Switch>
          </GridLayout>
          <Label
            text="This theme controller changes only this card. Your app owns scope and persistence."
            class="mt-3 opacity-75"
            textWrap="true"
          ></Label>
          <Button
            dsyButton
            text="Looks good"
            dsyColor="accent"
            marginTop="12"
            (pressed)="select('Appearance preference updated.')"
          ></Button>
        </StackLayout>
      }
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
export class NativeActionsExample {
  readonly createIcon = Plus;
  readonly family = input<'dropdowns' | 'fabs' | 'swaps' | 'theme-controllers'>('dropdowns');
  readonly menuIcons = {
    invite: lucideArtwork(UserPlus),
    link: lucideArtwork(Link),
    favorite: lucideArtwork(Star),
    archive: lucideArtwork(Archive),
  };
  readonly message = signal('Your workspace is up to date.');
  readonly preferences = signal({ sound: true });
  readonly preferenceForm = form(this.preferences);
  readonly darkTheme = DSY_DARK_THEME;
  readonly lightTheme = DSY_LIGHT_THEME;
  readonly localDark = signal(false);
  readonly localTheme = signal(DSY_LIGHT_THEME);
  select(action: string): void {
    this.message.set(action);
  }
  setTheme(event: DsyThemeControllerChange): void {
    this.localDark.set(event.checked);
    this.localTheme.set(event.checked ? event.theme : DSY_LIGHT_THEME);
  }
}
