import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import type { DsyButtonColor } from '@ngx-daisy/core/button';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyFormField } from '@ngx-daisy/native/form-field';
import { DsyInput } from '@ngx-daisy/native/input';
import {
  DsyStep,
  DsySteps,
  type DsyStepsMode,
  type DsyStepsOrientation,
} from '@ngx-daisy/native/steps';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-steps-preview',
  standalone: true,
  imports: [DsyButton, DsyFormField, DsyInput, DsyStep, DsySteps, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeStepsPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly project = signal({ name: '' });
  protected readonly fields = form(this.project, (path) =>
    required(path.name, { message: 'Enter a workspace name.' }),
  );
  protected readonly current = linkedSignal(
    computed(() => this.setting<number>('selectedIndex', 0)),
  );
  protected readonly mode = computed(() => this.setting<DsyStepsMode>('mode', 'workflow'));
  protected readonly orientation = computed(() =>
    this.setting<DsyStepsOrientation>('orientation', 'horizontal'),
  );
  protected readonly color = computed(() =>
    this.setting<DsyButtonColor | undefined>('color', 'primary'),
  );

  protected setting<T extends PlaygroundValue>(name: string, fallback: T): T {
    const group = this.values()[0];
    return group && Object.hasOwn(group, name) ? (group[name] as T) : fallback;
  }
}
