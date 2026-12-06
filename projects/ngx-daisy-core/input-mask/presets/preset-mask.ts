import type {
  DsyInputMaskEdit,
  DsyInputMaskFormatter,
  DsyInputMaskPosition,
  DsyInputMaskResult,
} from '@ngx-daisy/core/input-mask';

type Slot = '#' | 'A' | '*';

const slotClasses: Record<Slot, RegExp> = { '#': /[0-9]/, A: /[A-Za-z]/, '*': /[A-Za-z0-9]/ };

interface MaskDefinition {
  readonly pattern: string | ((value: string) => string);
  readonly uppercase?: boolean;
}

const presets = {
  'phone-us': { pattern: '(###) ###-####' },
  'phone-uk': {
    pattern: (value: string) => {
      const digits = value.replace(/[^0-9]/g, '');
      if (digits.startsWith('02')) return '### #### ####';
      if (/^01(?:1|[2-9]1)|^0[389]/.test(digits)) return '#### ### ####';
      return '##### ######';
    },
  },
  'phone-international': { pattern: '+###############' },
  'date-iso': { pattern: '####-##-##' },
  'date-us': { pattern: '##/##/####' },
  'date-eu': { pattern: '##/##/####' },
  'time-24h': { pattern: '##:##' },
  'time-seconds': { pattern: '##:##:##' },
  'zip-us': { pattern: '#####-####' },
  'postal-ca': { pattern: 'A#A #A#', uppercase: true },
  'ssn-us': { pattern: '###-##-####' },
  'card-number': {
    pattern: (value: string) =>
      /^3[47]/.test(value.replace(/[^0-9]/g, '')) ? '#### ###### #####' : '#### #### #### #### ###',
  },
  'card-expiry': { pattern: '##/##' },
  'card-cvc': { pattern: '####' },
  iban: { pattern: 'AA## **** **** **** **** **** **** **** **', uppercase: true },
} satisfies Record<string, MaskDefinition>;

export type DsyInputMaskPreset = keyof typeof presets;

export type DsyInputMaskConfig = DsyInputMaskPreset | { readonly pattern: string };

function applyInputMask(
  value: string,
  mask: DsyInputMaskConfig | DsyInputMaskFormatter,
  edit?: DsyInputMaskEdit,
): DsyInputMaskResult {
  if (typeof mask === 'object' && 'format' in mask) return mask.format(value, edit);
  const definition: MaskDefinition | undefined =
    typeof mask === 'string' && Object.hasOwn(presets, mask)
      ? presets[mask]
      : typeof mask === 'object'
        ? mask
        : undefined;
  const pattern =
    typeof definition?.pattern === 'function' ? definition.pattern(value) : definition?.pattern;
  const slots: { literal: string; accepts: RegExp }[] = [];
  let literal = '';
  for (let index = 0; pattern && index < pattern.length; index++) {
    const character = pattern[index];
    if (character === '\\') {
      literal += pattern[++index] ?? character;
    } else if (character === '#' || character === 'A' || character === '*') {
      slots.push({ literal, accepts: slotClasses[character] });
      literal = '';
    } else {
      literal += character;
    }
  }

  if (!slots.length) {
    return {
      text: value,
      positions: Array.from({ length: value.length }, (_, index) => ({
        source: index,
        display: index,
      })),
    };
  }

  const positions: DsyInputMaskPosition[] = [];
  let text = '';
  // National phone fields often receive an autofilled or pasted number with a country code.
  let source =
    mask === 'phone-us' && /^\D*1(?:\D*[0-9]){10}\D*$/.test(value) ? value.indexOf('1') + 1 : 0;
  for (const slot of slots) {
    if (value.startsWith(slot.literal, source)) source += slot.literal.length;
    while (source < value.length && !slot.accepts.test(value[source])) source++;
    if (source === value.length) break;

    text += slot.literal;
    positions.push({ source, display: text.length });
    const character = value[source++];
    text += definition?.uppercase ? character.toUpperCase() : character;
  }
  if (positions.length === slots.length) text += literal;
  return { text, positions };
}

/** Format a value for use with dsyInputMask before writing it to a form model. */
export function formatDsyInputMask(
  value: string,
  mask: DsyInputMaskConfig | DsyInputMaskFormatter,
): string {
  return applyInputMask(value, mask).text;
}

/** Use the compatibility formatter for a legacy preset or simple pattern. */
export function presetMask(mask: DsyInputMaskConfig): DsyInputMaskFormatter {
  return { format: (value) => applyInputMask(value, mask) };
}
