import type { DsyInputMaskEdit, DsyInputMaskFormatter } from '@ngx-daisy/core/input-mask';

export type DsyInputMaskSelector = (
  value: string,
  edit?: DsyInputMaskEdit,
) => DsyInputMaskFormatter;

/** Select a formatter for each proposed value. The selector must be stable for the same value and edit. */
export function dynamicMask(select: DsyInputMaskSelector): DsyInputMaskFormatter {
  return {
    acceptsEdit(value, edit) {
      return select(value, edit).acceptsEdit?.(value, edit) ?? true;
    },
    format(value, edit) {
      return select(value, edit).format(value, edit);
    },
  };
}
