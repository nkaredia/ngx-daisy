import type {
  DsyInputMaskEdit,
  DsyInputMaskFormatter,
  DsyInputMaskPosition,
} from '@ngx-daisy/core/input-mask';

const octetSize = 3;
const octetCount = 4;
const dot = /[.．。]/u;

function appendsDigits(value: string, edit?: DsyInputMaskEdit): boolean {
  if (edit?.inputType !== 'insertText' && edit?.inputType !== 'insertCompositionText') return false;
  const end = edit.previousValue.length;
  return (
    edit.selectionStart === end &&
    edit.selectionEnd === end &&
    value.startsWith(edit.previousValue) &&
    /^[0-9０-９]+$/u.test(value.slice(end))
  );
}

function readOctets(value: string, edit?: DsyInputMaskEdit): string[] | undefined {
  const octets = value.split(dot, octetCount + 1);
  if (octets.length > octetCount) return;

  const compact = octets.length === 1 && (!edit || edit.inputType === 'insertFromPaste');
  const appending = appendsDigits(value, edit);
  let groups = 0;
  for (const [index, octet] of octets.entries()) {
    const digits = octet.trim();
    if (digits.length > octetCount * octetSize || !/^[0-9０-９]*$/u.test(digits)) return;

    const needed = Math.max(1, Math.ceil(digits.length / octetSize));
    // Only compact input or continued typing can introduce a missing boundary.
    if (needed > 1 && !compact && !(appending && index === octets.length - 1)) return;
    groups += needed;
    if (groups > octetCount) return;
  }
  return octets;
}

/** Group compact digits into IPv4 octets and preserve manually entered dot boundaries. */
export function ipv4Mask(): DsyInputMaskFormatter {
  return {
    acceptsEdit: (value, edit) => readOctets(value, edit) !== undefined,
    format(value, edit) {
      const octets = readOctets(value, edit);
      if (!octets) return { text: '', positions: [] };

      const positions: DsyInputMaskPosition[] = [];
      let text = '';
      let octetStart = 0;

      for (const octet of octets) {
        const leftTrimmed = octet.trimStart();
        const digits = leftTrimmed.trimEnd();
        let source = octetStart + octet.length - leftTrimmed.length;
        for (let index = 0; index < digits.length; index++) {
          if (index > 0 && index % octetSize === 0) text += '.';
          positions.push({ source, display: text.length });
          text += digits[index].normalize('NFKC');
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
