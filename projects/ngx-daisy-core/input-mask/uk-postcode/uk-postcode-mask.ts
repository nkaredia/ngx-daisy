import type {
  DsyInputMaskFormatter,
  DsyInputMaskPosition,
  DsyInputMaskResult,
} from '@ngx-daisy/core/input-mask';

const outward = /^(?:[A-Z]{1,2}[0-9][0-9A-Z]?|GIR)$/;
const inward = /^[0-9][A-Z]{0,2}$/;
const historicalInward = /^0A{0,2}$/;
const separators = /[\s().\[\]{}\u002d\u2010-\u2015]/u;

function fitsInward(text: string, index: number): boolean {
  const rule = text.slice(0, index) === 'GIR' ? historicalInward : inward;
  return rule.test(text.slice(index));
}

function withSpace(
  text: string,
  positions: readonly DsyInputMaskPosition[],
  index: number,
  source?: number,
): DsyInputMaskResult {
  const shifted = positions.map((position) =>
    position.display < index ? position : { ...position, display: position.display + 1 },
  );
  if (source !== undefined) shifted.splice(index, 0, { source, display: index });
  return { text: text.slice(0, index) + ' ' + text.slice(index), positions: shifted };
}

/** Uppercase UK postcodes and space the variable-length outward and inward parts. */
export function ukPostcodeMask(): DsyInputMaskFormatter {
  return {
    format(value: string): DsyInputMaskResult {
      const positions: DsyInputMaskPosition[] = [];
      const boundaries: { index: number; source: number }[] = [];
      let text = '';
      let offset = 0;
      let separator: number | undefined;
      let space: number | undefined;

      for (const character of value) {
        const source = offset;
        offset += character.length;
        if (separators.test(character)) {
          separator ??= source;
          if (/\s/u.test(character)) space ??= source;
          continue;
        }

        if (separator !== undefined && outward.test(text)) {
          boundaries.push({ index: text.length, source: separator });
        }
        separator = undefined;
        space = undefined;
        positions.push({
          source,
          display: text.length,
          ...(character.length > 1 && {
            sourceLength: character.length,
            displayLength: character.length,
          }),
        });
        text += /[a-z]/.test(character) ? character.toUpperCase() : character;
      }

      // Respect a supplied boundary if possible. Keep malformed drafts editable for validation.
      const explicit = boundaries.find(({ index }) => fitsInward(text, index));
      if (explicit) return withSpace(text, positions, explicit.index);
      const malformed = boundaries[0];
      if (malformed && /[0-9]/.test(text[malformed.index])) {
        return withSpace(text, positions, malformed.index, malformed.source);
      }

      if (outward.test(text)) {
        // A typed trailing space selects the split before the inward digits arrive.
        return space !== undefined
          ? withSpace(text, positions, text.length, space)
          : { text, positions };
      }

      for (let index = Math.min(4, text.length - 1); index >= 2; index--) {
        if (outward.test(text.slice(0, index)) && fitsInward(text, index)) {
          return withSpace(text, positions, index);
        }
      }
      return malformed
        ? withSpace(text, positions, malformed.index, malformed.source)
        : { text, positions };
    },
  };
}
