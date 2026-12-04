export const LAST_CLOCK_MINUTE = 24 * 60 - 1;

export function parseClockTime(value: string): number | undefined {
  const parts = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  return parts ? Number(parts[1]) * 60 + Number(parts[2]) : undefined;
}

export function clockTimeValue(minutes: number): string {
  const hour = String(Math.floor(minutes / 60)).padStart(2, '0');
  const minute = String(minutes % 60).padStart(2, '0');
  return `${hour}:${minute}`;
}

export function createClockFormat(locale: string) {
  const options: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  };
  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat(locale, options);
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    formatter = new Intl.DateTimeFormat(undefined, options);
  }

  const language = formatter.resolvedOptions().locale;
  const normalize = (text: string) => text.replace(/[\s\p{Cf}]/gu, '').toLocaleLowerCase(language);
  const format = (minutes: number) => formatter.format(Date.UTC(2000, 0, 1, 0, minutes));
  let localizedMinutes: Map<string, number> | undefined;
  return {
    format,
    parse(text: string): number | undefined {
      const canonical = parseClockTime(text.trim());
      if (canonical !== undefined) return canonical;
      localizedMinutes ??= new Map(
        Array.from({ length: LAST_CLOCK_MINUTE + 1 }, (_, minutes) => [
          normalize(format(minutes)),
          minutes,
        ]),
      );
      return localizedMinutes.get(normalize(text));
    },
  };
}
