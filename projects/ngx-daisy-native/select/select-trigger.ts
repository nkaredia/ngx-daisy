import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';
import type { Button } from '@nativescript/core';
import type { DsyButtonColor, DsyButtonSize } from '@ngx-daisy/core/button';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyControlIcon } from '@ngx-daisy/native/control-icon';
import { ChevronDown } from 'lucide';

/** The native button and trailing indicator shared by select-style controls. */
@Component({
  selector: 'GridLayout[dsyNativeSelectTrigger]',
  standalone: true,
  imports: [DsyButton, DsyControlIcon],
  schemas: [NO_ERRORS_SCHEMA],
  host: { columns: '*, 40' },
  template: `
    <Button
      #button
      colSpan="2"
      dsyButton
      [text]="text()"
      variant="outline"
      dsyLayout="block"
      [dsyColor]="dsyColor()"
      [size]="size()"
      [disabled]="disabled()"
      [accessibilityLabel]="label()"
      [accessibilityHint]="description()"
      class="dsy-native-select-trigger"
      [class]="triggerClass()"
      (pressed)="opened.emit()"
    ></Button>
    <GridLayout
      col="1"
      [isUserInteractionEnabled]="false"
      [accessible]="false"
      [accessibilityHidden]="true"
      class="dsy-native-select-indicator"
      [class]="indicatorClass()"
    >
      <Image [dsyControlIcon]="chevron()" class="dsy-native-select-chevron"></Image>
    </GridLayout>
  `,
  styleUrl: './select.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyNativeSelectTrigger {
  readonly text = input.required<string>();
  readonly label = input.required<string>();
  readonly description = input('');
  readonly disabled = input(false);
  readonly dsyColor = input<DsyButtonColor>();
  readonly size = input<DsyButtonSize>('md');
  readonly triggerClass = input('');
  readonly indicatorClass = input('');
  readonly opened = output<void>();

  readonly chevron = input(ChevronDown);
  private readonly button = viewChild<unknown, ElementRef<Button>>('button', { read: ElementRef });
  readonly anchor = computed(() => this.button()?.nativeElement);
}
