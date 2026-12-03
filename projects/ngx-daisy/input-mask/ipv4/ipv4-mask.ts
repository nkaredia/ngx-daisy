import type { DsyInputMaskFormatter, DsyInputMaskPosition } from '@ngx-daisy/cdk/input-mask';

function readOctets(value: string): string[] | undefined {
  const octets = value.split(/[.．。]/u, 5);
  if (octets.length <= 4 && octets.every((octet) => /^[0-9０-９]{0,3}$/u.test(octet.trim()))) {
    return octets;
  }
  return undefined;
}

/** Normalize a dotted IPv4 draft while preserving the octet boundaries supplied by the user. */
export function ipv4Mask(): DsyInputMaskFormatter {
  return {
    acceptsEdit: (value) => readOctets(value) !== undefined,
    format(value) {
      const octets = readOctets(value);
      if (!octets) return { text: '', positions: [] };

      const positions: DsyInputMaskPosition[] = [];
      let text = '';
      let octetStart = 0;

      for (const octet of octets) {
        const leftTrimmed = octet.trimStart();
        const digits = leftTrimmed.trimEnd();
        let source = octetStart + octet.length - leftTrimmed.length;
        for (const digit of digits) {
          positions.push({ source, display: text.length });
          text += digit.normalize('NFKC');
          source++;
        }

        const separator = octetStart + octet.length;
        if (separator < value.length) {
          positions.push({ source: separator, display: text.length });
          text += '.';
        }
        octetStart = separator + 1;
      }

      return { text, positions };
    },
  };
}
