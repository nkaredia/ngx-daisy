import type { DsyInputMaskFormatter, DsyInputMaskResult } from '@ngx-daisy/core/input-mask';
import { formatPhoneNumber } from './phone-format';
import type { DsyPhoneCountryCode } from './phone-numbering-plans';

export interface DsyPhoneMaskOptions {
  /** Numbering plan for national numbers. A leading + selects an international plan. */
  readonly country?: DsyPhoneCountryCode;
}

const separators = /[\s().\u002d\u2010-\u2015]/u;
const digitZeros = [0x0030, 0x0660, 0x06f0, 0xff10];

function normalizeDigit(character: string): string | undefined {
  const code = character.charCodeAt(0);
  const zero = digitZeros.find((base) => code >= base && code <= base + 9);
  return zero === undefined ? undefined : String(code - zero);
}

function readPhoneNumber(value: string): { number: string; offsets: number[] } | null {
  let number = '';
  const offsets: number[] = [];

  for (let index = 0; index < value.length; index++) {
    const character = value[index];
    const symbol = character === '+' || character === '＋' ? '+' : normalizeDigit(character);
    if (symbol === '+' && number) return null;
    if (symbol) {
      number += symbol;
      offsets.push(index);
    } else if (!separators.test(character)) {
      return null;
    }
  }
  return { number, offsets };
}

function preserveInput(value: string): DsyInputMaskResult {
  return {
    text: value,
    positions: Array.from({ length: value.length }, (_, index) => ({
      source: index,
      display: index,
    })),
  };
}

/** Format an editable national or international phone number as it is entered. */
export function phoneMask({ country }: DsyPhoneMaskOptions = {}): DsyInputMaskFormatter {
  return {
    format(value) {
      const source = readPhoneNumber(value);
      if (!source) return preserveInput(value);

      const text = formatPhoneNumber(source.number, country);
      if (text === undefined) return preserveInput(value);
      const display = readPhoneNumber(text);
      // Keep extensions, malformed input and digits that a numbering plan cannot format editable.
      if (!display || display.number !== source.number) return preserveInput(value);

      return {
        text,
        positions: source.offsets.map((offset, index) => ({
          source: offset,
          display: display.offsets[index],
        })),
      };
    },
  };
}
