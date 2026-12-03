import { Directive } from '@angular/core';
import {
  ɵDsyInputMaskBase,
  type DsyInputMaskEdit,
  type DsyInputMaskFormatter,
  type DsyInputMaskResult,
} from '@ngx-daisy/cdk/input-mask';
import { applyInputMask, type DsyInputMaskConfig } from './input-mask';

@Directive({ selector: 'input[dsyInputMask]' })
export class DsyInputMask extends ɵDsyInputMaskBase<DsyInputMaskConfig | DsyInputMaskFormatter> {
  protected override formatter(
    mask: DsyInputMaskConfig | DsyInputMaskFormatter,
  ): DsyInputMaskFormatter | undefined {
    return typeof mask === 'object' && 'format' in mask ? mask : undefined;
  }

  protected override format(
    value: string,
    mask: DsyInputMaskConfig | DsyInputMaskFormatter,
    edit?: DsyInputMaskEdit,
  ): DsyInputMaskResult {
    return applyInputMask(value, mask, edit);
  }
}
