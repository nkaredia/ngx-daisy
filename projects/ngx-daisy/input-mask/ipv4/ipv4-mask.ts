import type { DsyInputMaskFormatter, DsyInputMaskPosition } from '@ngx-daisy/cdk/input-mask';

/** Normalize a dotted IPv4 draft while preserving the octet boundaries supplied by the user. */
export function ipv4Mask(): DsyInputMaskFormatter {
  return {
    format(value) {
      const positions: DsyInputMaskPosition[] = [];
      let text = '';
      let segmentStart = 0;

      // Keep incomplete and malformed segments visible for form validation.
      for (const segment of value.split(/[.．。]/u)) {
        const trimmed = segment.trimStart();
        let source = segmentStart + segment.length - trimmed.length;
        for (const character of trimmed.trimEnd()) {
          positions.push({
            source,
            display: text.length,
            ...(character.length > 1 && {
              sourceLength: character.length,
              displayLength: character.length,
            }),
          });
          text += /^[０-９]$/u.test(character) ? character.normalize('NFKC') : character;
          source += character.length;
        }

        const separator = segmentStart + segment.length;
        if (separator < value.length) {
          positions.push({ source: separator, display: text.length });
          text += '.';
        }
        segmentStart = separator + 1;
      }

      return { text, positions };
    },
  };
}
