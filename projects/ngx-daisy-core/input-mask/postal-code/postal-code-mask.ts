import type { DsyInputMaskFormatter, DsyInputMaskPosition } from '@ngx-daisy/core/input-mask';
import { ukPostcodeMask } from '@ngx-daisy/core/input-mask/uk-postcode';

export interface DsyPostalCodeMaskOptions {
  /** ISO 3166-1 alpha-2 country code, matched without regard to case. */
  readonly country: string;
}

// Domestic formats from the Universal Postal Union's country postcode table.
// Each profile describes editable slots and the (optional) separator between groups.
const profiles = new Map<string, string>(
  Object.entries({
    AT: '9999',
    AU: '9999',
    BE: '9999',
    BR: '99999-999',
    CA: 'A9A 9A9',
    CH: '9999',
    CN: '999999',
    CZ: '999 99',
    DE: '99999',
    DK: '9999',
    ES: '99999',
    FI: '99999',
    FR: '99999',
    GR: '999 99',
    IE: 'A9X XXXX',
    IN: '999999',
    IT: '99999',
    JP: '999-9999',
    KR: '99999',
    MX: '99999',
    NL: '9999 AA',
    NO: '9999',
    NZ: '9999',
    PL: '99-999',
    PT: '9999-999',
    SE: '999 99',
    SG: '999999',
    SK: '999 99',
    US: '99999-9999',
    ZA: '9999',
  }),
);

const slots: Readonly<Record<string, RegExp>> = {
  '9': /^[0-9]$/u,
  A: /^[A-Z]$/u,
  X: /^[0-9A-Z]$/u,
};
const separators = /[\s\-‐‑‒–—−－]/u;

const unchanged: DsyInputMaskFormatter = {
  format(value) {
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

/** Format a postal code draft for a supported country. Angular Forms owns validation. */
export function postalCodeMask({ country }: DsyPostalCodeMaskOptions): DsyInputMaskFormatter {
  const code = country.trim().toUpperCase();
  if (code === 'GB') return ukPostcodeMask();

  const profile = profiles.get(code);
  if (!profile) return unchanged;

  const boundary = profile.search(/[ -]/u);
  const separator = boundary < 0 ? '' : profile[boundary];
  const shape = separator ? profile.slice(0, boundary) + profile.slice(boundary + 1) : profile;

  return {
    format(value) {
      const trimmedEnd = value.trimEnd();
      const draft = trimmedEnd.trimStart();
      const positions: DsyInputMaskPosition[] = [];
      let offset = trimmedEnd.length - draft.length;
      let text = '';

      for (const character of draft) {
        const source = offset;
        offset += character.length;
        if (separator && text && separators.test(character)) continue;

        const narrow = /[０-９Ａ-Ｚａ-ｚ]/u.test(character)
          ? character.normalize('NFKC')
          : character;
        const edit = /[a-z]/u.test(narrow) ? narrow.toUpperCase() : narrow;
        const slot = positions.length;

        // Leave mismatched or extra characters visible for correction and validation.
        if (!slots[shape[slot]]?.test(edit)) return unchanged.format(value);
        if (slot === boundary) text += separator;
        positions.push({ source, display: text.length });
        text += edit;
      }

      return { text, positions };
    },
  };
}
