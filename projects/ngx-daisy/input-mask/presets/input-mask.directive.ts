import { Directive } from '@angular/core';
import {
  ɵDsyInputMaskBase,
  type DsyInputMaskFormatter,
  type DsyInputMaskResult,
} from '@ngx-daisy/cdk/input-mask';
import { applyInputMask, type DsyInputMaskConfig } from './input-mask';

@Directive({ selector: 'input[dsyInputMask]' })
export class DsyInputMask extends ɵDsyInputMaskBase<DsyInputMaskConfig | DsyInputMaskFormatter> {
  protected override format(
    value: string,
    mask: DsyInputMaskConfig | DsyInputMaskFormatter,
  ): DsyInputMaskResult {
    return applyInputMask(value, mask);
  }
}
