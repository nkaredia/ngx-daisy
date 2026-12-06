import type {
  DsyInputMaskEdit,
  DsyInputMaskFormatter,
  DsyInputMaskPosition,
} from '@ngx-daisy/core/input-mask';

export type DsyInputMaskPredicate = (value: string, edit?: DsyInputMaskEdit) => boolean;

function fullMatch(rule: RegExp): DsyInputMaskPredicate {
  // Start at offset zero and backtrack until an alternative reaches the absolute end.
  const expression = new RegExp(
    `(?:${rule.source})(?![\\s\\S])`,
    rule.flags.replace(/[gy]/g, '') + 'y',
  );
  return (value) => {
    expression.lastIndex = 0;
    return expression.test(value);
  };
}

/**
 * Require the rule to accept the entire draft. Include empty and partial values in the rule
 * when they should be editable. Accepted values keep their text. A rejected format returns empty text.
 */
export function predicateMask(rule: RegExp | DsyInputMaskPredicate): DsyInputMaskFormatter {
  const acceptsEdit = typeof rule === 'function' ? rule : fullMatch(rule);
  return {
    acceptsEdit,
    format(value, edit) {
      if (!acceptsEdit(value, edit)) return { text: '', positions: [] };

      const positions: DsyInputMaskPosition[] = [];
      let offset = 0;
      for (const character of value) {
        const length = character.length;
        positions.push({
          source: offset,
          display: offset,
          ...(length > 1 && { sourceLength: length, displayLength: length }),
        });
        offset += length;
      }
      return { text: value, positions };
    },
  };
}
