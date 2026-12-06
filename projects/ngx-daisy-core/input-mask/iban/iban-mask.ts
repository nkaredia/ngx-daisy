import type {
  DsyInputMaskFormatter,
  DsyInputMaskPosition,
  DsyInputMaskResult,
} from '@ngx-daisy/core/input-mask';
import { ibanBbanFormats } from './iban-formats';

const digits = /^[0-9]*$/;
const letters = /^[A-Z]*$/;
const alphanumerics = /^[0-9A-Z]*$/;
const segments: Readonly<Record<string, RegExp>> = {
  n: digits,
  a: letters,
  c: alphanumerics,
};

function matchesBbanDraft(bban: string, format: string): boolean {
  let offset = 0;
  for (const [, count, type] of format.matchAll(/(\d+)([nac])/g)) {
    const end = offset + Number(count);
    if (!segments[type].test(bban.slice(offset, end))) return false;
    offset = end;
  }
  return bban.length <= offset;
}

function preserveInput(value: string): DsyInputMaskResult {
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
}

function formatIban(value: string): DsyInputMaskResult {
  const positions: DsyInputMaskPosition[] = [];
  let compact = '';
  let text = '';
  let offset = 0;

  for (const character of value) {
    const source = offset;
    offset += character.length;
    if (/[\s\u002d\u2010-\u2015\uff0d]/u.test(character)) continue;
    const narrow = /[０-９Ａ-Ｚａ-ｚ]/u.test(character) ? character.normalize('NFKC') : character;
    if (!/^[0-9a-z]$/i.test(narrow)) return preserveInput(value);

    if (compact.length > 0 && compact.length % 4 === 0) text += ' ';
    positions.push({ source, display: text.length });
    const normalized = narrow.toUpperCase();
    compact += normalized;
    text += normalized;
  }

  const country = compact.slice(0, 2);
  const checkDigits = compact.slice(2, 4);
  if (!letters.test(country) || !digits.test(checkDigits)) return preserveInput(value);
  if (country.length === 2) {
    const format = ibanBbanFormats[country];
    if (!format || !matchesBbanDraft(compact.slice(4), format)) return preserveInput(value);
  }

  return { text, positions };
}

/** Format a draft IBAN in groups of four using the country in its two-letter prefix. */
export function ibanMask(): DsyInputMaskFormatter {
  return { format: formatIban };
}
