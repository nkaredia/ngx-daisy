import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { DsyChips, type DsyChipOption } from '@ngx-daisy/cdk/badge';

type ChipsExampleValues = Partial<{
  [
    Key in
      | 'mode'
      | 'multiple'
      | 'color'
      | 'size'
      | 'placeholder'
      | 'chipClass'
      | 'inputClass'
      | 'hidden'
      | 'disabled'
      | 'readonly'
      | 'required'
      | 'invalid'
      | 'touched'
      | 'dirty'
      | 'pending'
      | 'name'
      | 'id'
      | 'ariaLabel'
      | 'ariaLabelledBy'
      | 'ariaDescribedBy'
  ]: ReturnType<DsyChips[Key]>;
}>;

@Component({
  selector: 'demo-chips-example',
  standalone: true,
  imports: [DsyChips],
  templateUrl: './chips-example.html',
  styleUrl: './chips-example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ChipsExample {
  readonly values = input<readonly ChipsExampleValues[]>([]);
  protected readonly props = computed(() => this.values()[0] ?? {});
  protected readonly tags = signal<readonly string[] | null>(['Design', 'Ready for review']);
  protected readonly departments = signal<readonly string[] | null>(['design']);
  protected readonly options: readonly DsyChipOption[] = [
    { value: 'design', label: 'Design' },
    { value: 'engineering', label: 'Engineering' },
    { value: 'product', label: 'Product' },
    { value: 'research', label: 'Research', disabled: true },
  ];
}
