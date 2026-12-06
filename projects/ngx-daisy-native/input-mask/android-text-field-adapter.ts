import type { TextField } from '@nativescript/core';
import type { DsyInputMaskFormatter } from '@ngx-daisy/core/input-mask';
import { NativeMaskEditor, type NativeTextSnapshot } from './native-mask-editor';

interface AndroidText {
  toString(): string;
}
interface AndroidEditor {
  getText(): AndroidText;
  getSelectionStart(): number;
  getSelectionEnd(): number;
  addTextChangedListener(watcher: object): void;
  removeTextChangedListener(watcher: object): void;
}
interface TextWatcher {
  beforeTextChanged(text: AndroidText, start: number, count: number, after: number): void;
  onTextChanged(text: AndroidText, start: number, before: number, count: number): void;
  afterTextChanged(text: AndroidText): void;
}

declare const android: {
  text: { TextWatcher: new (watcher: TextWatcher) => object };
  view: {
    inputmethod: {
      BaseInputConnection: {
        getComposingSpanStart(text: AndroidText): number;
        getComposingSpanEnd(text: AndroidText): number;
      };
    };
  };
};

function read(native: AndroidEditor): NativeTextSnapshot {
  const text = native.getText();
  const { BaseInputConnection } = android.view.inputmethod;
  const start = native.getSelectionStart();
  const end = native.getSelectionEnd();
  return {
    value: text.toString(),
    selectionStart: start < 0 ? null : start,
    selectionEnd: end < 0 ? null : end,
    marked:
      BaseInputConnection.getComposingSpanStart(text) >= 0 &&
      BaseInputConnection.getComposingSpanEnd(text) >= 0,
  };
}

/** Take Android's editable snapshot after its TextWatcher notifications finish. */
export function bindAndroidMaskEditor(
  field: TextField,
  formatter: () => DsyInputMaskFormatter,
  editable: () => boolean,
  publish: (display: string) => void,
) {
  const native = field.android as AndroidEditor;
  const editor = new NativeMaskEditor(read(native));
  let before: NativeTextSnapshot | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let writing = false;
  let disposed = false;

  const commit = () => {
    if (disposed || writing || !editable()) return;
    const snapshot = read(native);
    const result = editor.afterNativeEdit(snapshot, formatter());
    if (!result) return;
    writing = true;
    try {
      if (result.value !== snapshot.value) field.text = result.value;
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
    if (result.publish) publish(result.value);
  };

  const watcher = new android.text.TextWatcher({
    beforeTextChanged() {
      if (!writing && !disposed) before = read(native);
    },
    onTextChanged(text, start, count, inserted) {
      if (before && !writing && !disposed) {
        editor.beforeNativeEdit(before, {
          start,
          length: count,
          text: text.toString().slice(start, start + inserted),
        });
      }
      before = undefined;
    },
    afterTextChanged() {
      if (writing || disposed) return;
      clearTimeout(timer);
      timer = setTimeout(commit, 0);
    },
  });
  native.addTextChangedListener(watcher);

  return {
    write(display: string): void {
      if (disposed) return;
      clearTimeout(timer);
      writing = true;
      try {
        if (native.getText().toString() !== display) field.text = display;
        editor.reset(read(native));
      } finally {
        writing = false;
      }
    },
    endEditing(): void {
      clearTimeout(timer);
      commit();
    },
    dispose(): void {
      disposed = true;
      clearTimeout(timer);
      native.removeTextChangedListener(watcher);
    },
  };
}
