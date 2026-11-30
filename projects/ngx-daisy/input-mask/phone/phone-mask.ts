import type { DsyInputMaskFormatter, DsyInputMaskResult } from '@ngx-daisy/cdk/input-mask';
import { AsYouType, parseDigits, type CountryCode } from 'libphonenumber-js/min';

export interface DsyPhoneMaskOptions {
  /** Numbering plan for national numbers. A leading + selects an international plan. */
  readonly country?: CountryCode;
}

const separators = /[\s().\u002d\u2010-\u2015]/u;

function readPhoneNumber(value: string): { number: string; offsets: number[] } | null {
  let number = '';
  const offsets: number[] = [];

  for (let index = 0; index < value.length; index++) {
    const character = value[index];
    const symbol = character === '+' || character === '＋' ? '+' : parseDigits(character);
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
      if (!source || (!country && !source.number.startsWith('+'))) return preserveInput(value);

      const text = new AsYouType(country).input(source.number);
      const display = readPhoneNumber(text);
      // Keep extensions, malformed input and digits that the provider would discard editable.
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
