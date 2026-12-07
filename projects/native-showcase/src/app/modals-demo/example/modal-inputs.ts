import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  signal,
} from '@angular/core';
import { DsyAutocomplete, type DsyAutocompleteOption } from '@ngx-daisy/native/autocomplete';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyModal } from '@ngx-daisy/native/modal';
import {
  DsySearchableSelect,
  type DsySearchableSelectOption,
} from '@ngx-daisy/native/searchable-select';
import { DSY_DARK_THEME, DsyTheme, defineDaisyTheme } from '@ngx-daisy/native/theme';

@Component({
  selector: 'app-native-modal-inputs-example',
  standalone: true,
  imports: [DsyAutocomplete, DsyButton, DsyModal, DsySearchableSelect, DsyTheme],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout [dsyTheme]="planningTheme">
      <Button
        dsyButton
        dsyColor="primary"
        text="Open project planning"
        (pressed)="open(planning)"
      ></Button>
      @if (result(); as confirmation) {
        <Label
          [text]="confirmation"
          textWrap="true"
          class="bg-base-100 text-base-content rounded-box mt-3 p-3"
          accessibilityLiveRegion="polite"
        ></Label>
      }
      <ng-template
        dsyModal
        #planning="dsyModal"
        label="Plan project delivery"
        (closed)="report($event)"
      >
        <StackLayout>
          <Label
            text="Choose where to plan the project and where to send it."
            textWrap="true"
            class="mb-4"
          ></Label>
          <Label text="Workspace" class="font-semibold mb-2"></Label>
          <GridLayout
            dsySearchableSelect
            label="Project workspace"
            placeholder="Choose workspace"
            searchLabel="Search project workspaces"
            [options]="workspaces"
            [value]="workspace()"
            (valueChange)="workspace.set($event)"
            class="mb-4"
          />
          <Label text="Delivery city" class="font-semibold mb-2"></Label>
          <TextField
            dsyAutocomplete
            label="Delivery city"
            placeholder="Type a city"
            [options]="cities"
            [value]="city()"
            (valueChange)="city.set($event)"
            class="mb-4"
          />
          <Button
            dsyButton
            dsyColor="primary"
            text="Save project plan"
            [disabled]="!workspaceLabel() || !city().trim()"
            (pressed)="
              planning.close('Project planned for ' + workspaceLabel() + ' in ' + city() + '.')
            "
          ></Button>
        </StackLayout>
      </ng-template>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeModalInputsExample {
  protected readonly planningTheme = defineDaisyTheme({
    ...DSY_DARK_THEME,
    name: 'project-planning',
    tokens: {
      ...DSY_DARK_THEME.tokens,
      '--color-base-100': '#20352f',
      '--color-base-200': '#29493f',
      '--color-base-300': '#183129',
      '--color-primary': '#68dac2',
      '--color-primary-content': '#183129',
    },
  });
  protected readonly workspaces: readonly DsySearchableSelectOption[] = [
    { value: 'ops', label: 'Operations Hub' },
    { value: 'design', label: 'Design Studio', description: 'Prototype reviews and handoffs' },
    { value: 'archive', label: 'Legacy Studio', disabled: true },
  ];
  protected readonly cities: readonly DsyAutocompleteOption[] = [
    { value: 'Portland', description: 'Oregon, United States' },
    { value: 'Porto', description: 'Portugal' },
    { value: 'Boston', description: 'Massachusetts, United States' },
  ];
  protected readonly workspace = signal<string | null>(null);
  protected readonly city = signal('');
  protected readonly result = signal('');
  protected readonly workspaceLabel = computed(
    () => this.workspaces.find(({ value }) => value === this.workspace())?.label,
  );

  protected open(dialog: DsyModal): void {
    this.workspace.set(null);
    this.city.set('');
    this.result.set('');
    dialog.open();
  }

  protected report(result: unknown): void {
    if (typeof result === 'string') this.result.set(result);
  }
}
