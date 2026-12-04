import { CdkStepHeader, CdkStepper } from '@angular/cdk/stepper';
import { isPlatformServer, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  PLATFORM_ID,
  QueryList,
  ViewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { DsyStep, DsyStepIcon, DsySteps } from './steps';
import { DsyStepperStep } from './stepper-step';

@Component({
  selector: 'dsy-steps, dsy-stepper',
  exportAs: 'dsyStepper',
  standalone: true,
  imports: [CdkStepHeader, DsyStep, DsyStepIcon, DsySteps, NgTemplateOutlet],
  providers: [{ provide: CdkStepper, useExisting: DsyStepper }],
  host: {
    class: 'dsy-stepper',
    '[attr.data-orientation]': 'orientation',
  },
  templateUrl: './stepper.html',
  styleUrl: './stepper.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyStepper extends CdkStepper {
  @ViewChildren(CdkStepHeader) override _stepHeader: QueryList<CdkStepHeader> = undefined!;

  /** Progress displays app-owned milestone state. Workflow shows the selected panel. */
  readonly mode = input<'progress' | 'workflow'>('workflow');
  readonly color = input<ReturnType<DsyStep['color']>>('primary');
  readonly listClass = input('');
  readonly headerClass = input('');
  readonly panelClass = input('');
  readonly ariaLabel = input('Steps', { alias: 'aria-label' });
  readonly ariaLabelledBy = input<string | null>(null, { alias: 'aria-labelledby' });
  protected readonly isServer = isPlatformServer(inject(PLATFORM_ID));

  protected get progressSteps(): readonly DsyStepperStep[] {
    return this.steps.filter((step): step is DsyStepperStep => step instanceof DsyStepperStep);
  }

  override next(): void {
    if (this.mode() === 'workflow' && this.steps.length) super.next();
  }

  override previous(): void {
    if (this.mode() === 'workflow' && this.steps.length) super.previous();
  }

  override reset(): void {
    if (this.mode() === 'workflow' && this.steps.length) super.reset();
  }

  protected onHeaderKeydown(event: KeyboardEvent): void {
    // Native buttons already activate on Enter and Space.
    switch (event.key) {
      case 'Enter':
      case ' ':
        return;
      case 'ArrowLeft':
      case 'ArrowRight':
        if (this.orientation === 'vertical') return;
        break;
    }

    this._onKeydown(event);
  }
}
