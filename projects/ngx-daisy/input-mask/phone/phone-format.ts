import {
  phoneCallingCodeRegions,
  phoneNumberingPlans,
  type DsyPhoneCountryCode,
  type PhoneNumberFormat,
  type PhoneNumberingPlan,
} from './phone-numbering-plans';

const draftDigit = '_';
const prefixPatterns = new Map<string, RegExp>();
const formatPatterns = new Map<string, { readonly pattern: RegExp; readonly capacity: number }>();

function prefixPattern(source: string): RegExp {
  let pattern = prefixPatterns.get(source);
  if (!pattern) {
    pattern = new RegExp(`^(?:${source})`);
    prefixPatterns.set(source, pattern);
  }
  return pattern;
}

function formatPattern(source: string): { readonly pattern: RegExp; readonly capacity: number } {
  let format = formatPatterns.get(source);
  if (!format) {
    let capacity = 0;
    for (const [, minimum, maximum] of source.matchAll(/\(\\d(?:\{(\d+)(?:,(\d+))?\})?\)/g)) {
      capacity += Number(maximum ?? minimum ?? 1);
    }
    format = { pattern: new RegExp(`^(?:${source})$`), capacity };
    formatPatterns.set(source, format);
  }
  return format;
}

function readNationalNumber(
  digits: string,
  plan: PhoneNumberingPlan,
): { readonly digits: string; readonly prefix: string } {
  const nationalPrefix = plan[2];
  const source = plan[5] || nationalPrefix;
  const match = source ? prefixPattern(source).exec(digits) : null;
  if (!match?.[0] || match[0].length === digits.length) return { digits, prefix: '' };

  const rest = digits.slice(match[0].length);
  const transform = plan[6];
  if (transform && match.slice(1).some(Boolean)) {
    return {
      digits: digits.replace(prefixPattern(source), transform),
      prefix: digits.startsWith(nationalPrefix) ? nationalPrefix : '',
    };
  }
  // A parsing prefix can consume digits which the format rule writes back separately.
  const prefix = nationalPrefix && match[0].startsWith(nationalPrefix) ? nationalPrefix : match[0];
  return { digits: rest, prefix };
}

function nationalLayout(format: PhoneNumberFormat, prefix: string): string | undefined {
  const [, replacement, , prefixRule, , optionalPrefix] = format;
  if (!prefixRule) return prefix ? `${prefix} ${replacement}` : replacement;

  const firstGroup = /\$\d+/.exec(replacement)?.[0];
  if (!firstGroup) return;
  const rule = prefixRule.replaceAll('$NP', prefix).replaceAll('$FG', firstGroup);
  const needsPrefix = /\$NP|\d/.test(prefixRule.replace(/\$\d+/g, ''));
  if (!prefix && needsPrefix) return optionalPrefix ? replacement : undefined;
  return replacement.replace(firstGroup, () => rule);
}

function renderLayout(layout: string, groups: readonly string[]): string {
  const full = layout.replace(/\$(\d+)/g, (_, group: string) => groups[Number(group) - 1] ?? '');
  const endOfDraft = full.indexOf(draftDigit);
  if (endOfDraft < 0) return full;
  return full
    .slice(0, endOfDraft)
    .replace(/\([^)]*$/, (openGroup) => openGroup.slice(1))
    .replace(/[\s.\-]+$/, '');
}

function formatNumber(
  digits: string,
  original: string,
  formats: readonly PhoneNumberFormat[],
  prefix: string,
  international: boolean,
): string | undefined {
  let draft: string | undefined;
  let local: string | undefined;
  for (const format of formats) {
    const [source, replacement, leadingDigits, , internationalReplacement] = format;
    const localOnly = internationalReplacement === 'NA';
    if (international && localOnly) continue;

    // Successive leading-digit rules refine the candidate as its area code becomes known.
    const leading =
      leadingDigits[Math.min(Math.max(digits.length - 3, 0), leadingDigits.length - 1)];
    if (leading && !prefixPattern(leading).test(digits)) continue;

    const layout = international
      ? (internationalReplacement || replacement)
          .replace(/[.()-]+/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
      : nationalLayout(format, prefix);
    if (!layout) continue;

    const { pattern, capacity } = formatPattern(source);
    const full = pattern.exec(digits);
    if (full) {
      const formatted = renderLayout(layout, full.slice(1));
      // A national transform is usable only if the rendered text contains exactly what was typed.
      if (formatted.replace(/\D/g, '') === original) {
        if (!localOnly) return formatted;
        local ??= formatted;
      }
    }
    if (draft !== undefined || localOnly || digits.length >= capacity) continue;

    const padded = pattern.exec(digits.padEnd(capacity, '0'));
    if (!padded) continue;
    let offset = 0;
    const groups = padded.slice(1).map((group) => {
      const end = offset + group.length;
      const result = digits.slice(offset, end).padEnd(group.length, draftDigit);
      offset = end;
      return result;
    });
    const formatted = renderLayout(layout, groups);
    if (formatted.replace(/\D/g, '') === original) draft = formatted;
  }
  return draft ?? local;
}

function findCallingCode(number: string): string | undefined {
  for (let length = 1; length <= 3 && length <= number.length; length++) {
    const code = number.slice(0, length);
    if (Object.hasOwn(phoneCallingCodeRegions, code)) return code;
  }
  return undefined;
}

function getFormats(plan: PhoneNumberingPlan): readonly PhoneNumberFormat[] {
  if (plan[4].length) return plan[4];
  const main = phoneCallingCodeRegions[plan[0]]?.[0];
  return (main && phoneNumberingPlans[main]?.[4]) || [];
}

function formatInternational(number: string, accessPrefix: string): string | undefined {
  const callingCode = findCallingCode(number);
  if (!callingCode) return;

  const digits = number.slice(callingCode.length);
  const plans = phoneCallingCodeRegions[callingCode].map((region) => phoneNumberingPlans[region]);
  const plan = plans.find((plan) => plan[3] && prefixPattern(plan[3]).test(digits)) ?? plans[0];
  const head = accessPrefix + callingCode;
  if (!digits) return head;
  const formatted = formatNumber(digits, digits, getFormats(plan), '', true);
  return `${head} ${formatted ?? digits}`;
}

export function formatPhoneNumber(
  number: string,
  country?: DsyPhoneCountryCode,
): string | undefined {
  if (number.length > 32) return;
  if (number.startsWith('+')) return formatInternational(number.slice(1), '+') ?? number;
  const plan =
    country && Object.hasOwn(phoneNumberingPlans, country) && phoneNumberingPlans[country];
  if (!plan) return;

  const idd = plan[1] && prefixPattern(plan[1]).exec(number)?.[0];
  if (idd) {
    const international = formatInternational(number.slice(idd.length), `${idd} `);
    if (international) return international;
  }

  const { digits, prefix } = readNationalNumber(number, plan);
  return formatNumber(digits, number, getFormats(plan), prefix, false) ?? number;
}
