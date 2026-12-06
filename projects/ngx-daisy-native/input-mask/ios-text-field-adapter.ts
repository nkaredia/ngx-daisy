import { Application, type TextField } from '@nativescript/core';
import type { DsyInputMaskFormatter } from '@ngx-daisy/core/input-mask';
import { NativeMaskEditor, type NativeTextSnapshot } from './native-mask-editor';

interface NativeTextRange {
  readonly start: object;
  readonly end: object;
}
interface NativeTextField {
  text: string | null;
  readonly beginningOfDocument: object;
  readonly selectedTextRange: NativeTextRange | null;
  readonly markedTextRange: NativeTextRange | null;
  offsetFromPositionToPosition(from: object, to: object): number;
}
interface IOSNativeProposal {
  readonly location: number;
  readonly length: number;
}
type IOSShouldChange = (
  this: TextField,
  editor: NativeTextField,
  range: IOSNativeProposal,
  replacement: string,
) => boolean;
type FieldWithPrecommit = TextField & {
  textFieldShouldChangeCharactersInRangeReplacementString?: IOSShouldChange;
};

declare const UITextFieldTextDidChangeNotification: string;

function read(native: NativeTextField): NativeTextSnapshot {
  const selection = native.selectedTextRange;
  const start = native.beginningOfDocument;
  return {
    value: native.text ?? '',
    selectionStart: selection ? native.offsetFromPositionToPosition(start, selection.start) : null,
    selectionEnd: selection ? native.offsetFromPositionToPosition(start, selection.end) : null,
    marked: !!native.markedTextRange,
  };
}

/** Experimental binding for one loaded native editor. Keeps NativeScript's delegate intact. */
export function bindIOSMaskEditor(
  field: FieldWithPrecommit,
  formatter: () => DsyInputMaskFormatter,
  editable: () => boolean,
  publish: (display: string) => void,
): { dispose(): void; write(display: string): void; endEditing(): void } {
  const native = field.ios as NativeTextField;
  const editor = new NativeMaskEditor(read(native));
  const method = 'textFieldShouldChangeCharactersInRangeReplacementString';
  const beforeDescriptor = Object.getOwnPropertyDescriptor(field, method);
  const original = field[method];
  let timer: ReturnType<typeof setTimeout> | undefined;
  let writing = false;
  let disposed = false;
  let displayed = native.text ?? '';
  const commit = (snapshot: NativeTextSnapshot) => {
    if (disposed || writing || !editable()) return;
    const result = editor.afterNativeEdit(snapshot, formatter());
    if (!result) return;
    writing = true;
    try {
      if (result.value !== snapshot.value) {
        field.text = result.value;
        // NativeScript may already have the value when UIKit reported a later change.
        if (native.text !== result.value) native.text = result.value;
      }
      if (
        result.selectionStart !== null &&
        result.selectionEnd !== null &&
        (result.value !== snapshot.value ||
          result.selectionStart !== snapshot.selectionStart ||
          result.selectionEnd !== snapshot.selectionEnd)
      ) {
        field.setSelection(result.selectionStart, result.selectionEnd);
      }
    } finally {
      writing = false;
    }
    displayed = result.value;
    if (result.publish) publish(result.value);
  };
  const scheduleRead = () => {
    if (writing || disposed) return;
    clearTimeout(timer);
    // Read selectedTextRange only after UIKit has applied its edit.
    timer = setTimeout(() => commit(read(native)), 0);
  };
  let wrapper: IOSShouldChange | undefined;
  if (original) {
    wrapper = function (source, range, replacement) {
      const before = read(source);
      const allowed = original.call(this, source, range, replacement);
      if (allowed) {
        editor.beforeNativeEdit(before, {
          start: range.location,
          length: range.length,
          text: replacement,
        });
        scheduleRead();
      }
      return allowed;
    };
    field[method] = wrapper;
  }
  const app = Application.ios;
  const observer = app.addNotificationObserver(UITextFieldTextDidChangeNotification, (event) => {
    if (event.object !== native || writing || disposed) return;
    // Process each committed keyboard edit before the next native edit can begin.
    clearTimeout(timer);
    commit(read(native));
  });

  return {
    write(display) {
      // A form echo must never supersede a newer native edit or marked text.
      if (disposed || display === displayed) return;
      clearTimeout(timer);
      writing = true;
      try {
        if (field.text !== display) field.text = display;
        if (native.text !== display) native.text = display;
        editor.reset(read(native));
        displayed = display;
      } finally {
        writing = false;
      }
    },
    endEditing() {
      if (disposed) return;
      clearTimeout(timer);
      commit(read(native));
    },
    dispose() {
      disposed = true;
      clearTimeout(timer);
      app.removeNotificationObserver(observer, UITextFieldTextDidChangeNotification);
      if (wrapper && field[method] === wrapper) {
        if (beforeDescriptor) Object.defineProperty(field, method, beforeDescriptor);
        else delete field[method];
      }
    },
  };
}
