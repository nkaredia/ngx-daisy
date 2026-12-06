import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChildren,
} from '@angular/core';
import type { DsyButtonColor } from '@ngx-daisy/core/button';
import { DsyButton } from '@ngx-daisy/native/button';
import { restoreDisclosureFocus } from '@ngx-daisy/native/collapse';
import { DsyControlIcon } from '@ngx-daisy/native/control-icon';
import type { Button, View } from '@nativescript/core';
import { Circle, CircleCheck, CircleDot } from 'lucide';

export type DsyStepsMode = 'progress' | 'workflow';
export type DsyStepsOrientation = 'horizontal' | 'vertical';

type StepState = {
  valid(): boolean;
  pending(): boolean;
  markAsTouched(): void;
};

/** A Signal Forms field tree with validation and touch state. */
export type DsyNativeStepControl = () => StepState;

export interface DsyStepSelectionChange {
  readonly previousIndex: number;
  readonly selectedIndex: number;
  readonly previousStep?: DsyStep;
  readonly selectedStep: DsyStep;
}

/** Use the same steps to show progress or move through a native workflow. */
@Component({
  selector: 'StackLayout[dsySteps]',
  standalone: true,
  imports: [DsyButton, DsyControlIcon],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './steps.html',
  styleUrl: './steps.scss',
  exportAs: 'dsySteps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-steps' },
})
export class DsySteps {
  readonly mode = input<DsyStepsMode>('workflow');
  readonly orientation = input<DsyStepsOrientation>('horizontal');
  readonly selectedIndex = model(0);
  readonly linear = input(false, { transform: booleanAttribute });
  readonly label = input('Steps');
  readonly color = input<DsyButtonColor | undefined>('primary', { alias: 'dsyColor' });
  readonly listClass = input('');
  readonly headerClass = input('');
  readonly panelClass = input('');
  readonly selectionChange = output<DsyStepSelectionChange>();
  readonly items = contentChildren(DsyStep, { descendants: false });

  private readonly headers = viewChildren<unknown, ElementRef<Button>>('header', {
    read: ElementRef,
  });
  protected readonly completeIcon = CircleCheck;
  protected readonly currentIcon = CircleDot;
  protected readonly pendingIcon = Circle;
  readonly index = computed(() => {
    const items = this.items();
    const requested = Math.max(
      0,
      Math.min(items.length - 1, Math.trunc(this.selectedIndex()) || 0),
    );
    return items[requested] && !items[requested].disabled()
      ? requested
      : items.findIndex((step) => !step.disabled());
  });

  select(index: number): boolean {
    const items = this.items();
    const previousIndex = this.index();
    const previousStep = items[previousIndex];
    const selectedStep = items[index];
    if (
      this.mode() !== 'workflow' ||
      !selectedStep ||
      index === previousIndex ||
      !this.canActivate(index)
    )
      return false;

    previousStep?.markInteracted();
    if (this.linear() && index > previousIndex) {
      const blocked = items.slice(0, index).find((step) => !step.optional() && !step.isComplete());
      if (blocked) {
        blocked.markInteracted();
        blocked.touch();
        return false;
      }
    }

    this.selectedIndex.set(index);
    this.selectionChange.emit({ previousIndex, selectedIndex: index, previousStep, selectedStep });
    return true;
  }

  next(): boolean {
    const next = this.items().findIndex((step, index) => index > this.index() && !step.disabled());
    return this.select(next);
  }

  previous(): boolean {
    const items = this.items();
    const previous = items
      .slice(0, this.index())
      .reverse()
      .find((step) => step.editable() && !step.disabled());
    return previous ? this.select(items.indexOf(previous)) : false;
  }

  /** Reset navigation and interaction markers. The application owns form values. */
  reset(): void {
    this.items().forEach((step) => step.clearInteraction());
    this.selectedIndex.set(0);
  }

  activeHeader(): Button | undefined {
    return this.headers()[this.index()]?.nativeElement;
  }

  protected canActivate(index: number): boolean {
    const step = this.items()[index];
    return !!step && !step.disabled() && (index >= this.index() || step.editable());
  }

  protected stepName(step: DsyStep, index: number, current: boolean): string {
    const state = current
      ? 'Current step'
      : step.isComplete()
        ? 'Completed'
        : step.optional()
          ? 'Optional'
          : '';
    return [this.numberedLabel(step, index), state].filter(Boolean).join(', ');
  }

  protected numberedLabel(step: DsyStep, index: number): string {
    return `${index + 1}. ${step.label()}`;
  }
}

@Component({
  selector: 'StackLayout[dsyStep]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-step-panel',
    '[visibility]': 'active() ? "visible" : "collapse"',
    '[accessibilityHidden]': '!active()',
    '[isUserInteractionEnabled]': 'active()',
  },
})
export class DsyStep {
  readonly label = input('');
  readonly current = input(false, { transform: booleanAttribute });
  readonly completed = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly optional = input(false, { transform: booleanAttribute });
  readonly editable = input(true, { transform: booleanAttribute });
  readonly color = input<DsyButtonColor>(undefined, { alias: 'dsyColor' });
  readonly stepControl = input<DsyNativeStepControl>();
  readonly interacted = output<void>();

  private readonly owner = inject(DsySteps, { optional: true, skipSelf: true });
  private readonly view = inject<ElementRef<View>>(ElementRef).nativeElement;
  private interactionReported = false;
  protected readonly active = signal(false);

  readonly isComplete = computed(() => {
    const control = this.stepControl();
    if (!control) return this.completed();
    const state = control();
    return state.valid() && !state.pending();
  });

  constructor() {
    effect(() => {
      const owner = this.owner;
      const shown = owner
        ? owner.mode() === 'workflow' && owner.items()[owner.index()] === this
        : true;
      if (!shown && untracked(this.active) && this.view.isLoaded) {
        restoreDisclosureFocus(this.view, owner?.activeHeader());
      }
      this.active.set(shown);
    });
  }

  markInteracted(): void {
    if (this.interactionReported) return;
    this.interactionReported = true;
    this.interacted.emit();
  }

  clearInteraction(): void {
    this.interactionReported = false;
  }

  touch(): void {
    this.stepControl()?.().markAsTouched();
  }
}
