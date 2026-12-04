import { Directive, forwardRef } from '@angular/core';
import {
  ɵDSY_INPUT_MASK_CONTROL,
  ɵDsyInputMaskBase,
  type DsyInputMaskFormatter,
} from '@ngx-daisy/cdk/input-mask';
import { applyInputMask, type DsyInputMaskConfig } from './input-mask';

@Directive({
  selector: 'input[dsyInputMask], textarea[dsyInputMask]',
  providers: [{ provide: ɵDSY_INPUT_MASK_CONTROL, useExisting: forwardRef(() => DsyInputMask) }],
})
export class DsyInputMask extends ɵDsyInputMaskBase<DsyInputMaskConfig | DsyInputMaskFormatter> {
  protected override formatter(
    mask: DsyInputMaskConfig | DsyInputMaskFormatter,
  ): DsyInputMaskFormatter {
    return typeof mask === 'object' && 'format' in mask
      ? mask
      : { format: (value) => applyInputMask(value, mask) };
  }
}
