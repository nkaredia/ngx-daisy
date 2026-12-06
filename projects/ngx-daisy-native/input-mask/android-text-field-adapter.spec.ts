import type { TextField } from '@nativescript/core';
import { patternMask } from '@ngx-daisy/core/input-mask/pattern';
import { bindAndroidMaskEditor } from './android-text-field-adapter';

function setup() {
  let value = 'AB';
  let selection = 2;
  let marked = false;
  vi.stubGlobal('android', {
    text: {
      TextWatcher: class {
        constructor(watcher: object) {
          return watcher;
        }
      },
    },
    view: {
      inputmethod: {
        BaseInputConnection: {
          getComposingSpanStart: () => (marked ? 2 : -1),
          getComposingSpanEnd: () => (marked ? value.length : -1),
        },
      },
    },
  });
  const native = {
    getText: () => ({ toString: () => value }),
    getSelectionStart: () => selection,
    getSelectionEnd: () => selection,
    addTextChangedListener: vi.fn(),
    removeTextChangedListener: vi.fn(),
  };
  const field = {
    android: native,
    get text() {
      return value;
    },
    set text(text: string) {
      value = text;
    },
    setSelection: vi.fn((start: number) => (selection = start)),
  };
  const publish = vi.fn();
  const mask = patternMask({ pattern: 'AA-##' });
  const binding = bindAndroidMaskEditor(
    field as unknown as TextField,
    () => mask,
    () => true,
    publish,
  );
  const [watcher] = native.addTextChangedListener.mock.calls[0];
  const edit = (replacement: string, from: number, remove: number, composing = false) => {
    watcher.beforeTextChanged(native.getText(), from, remove, replacement.length);
    value = value.slice(0, from) + replacement + value.slice(from + remove);
    selection = from + replacement.length;
    marked = composing;
    watcher.onTextChanged(native.getText(), from, remove, replacement.length);
    watcher.afterTextChanged(native.getText());
    vi.runAllTimers();
  };
  return { field, native, watcher, binding, publish, edit };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('waits for Android composition and remaps the caret on its committed text', () => {
  const { field, native, watcher, binding, publish, edit } = setup();
  edit('a', 2, 0, true);
  expect(field.text).toBe('ABa');
  expect(publish).not.toHaveBeenCalled();
  edit('12', 2, 1);
  expect(field.text).toBe('AB-12');
  expect(field.setSelection).toHaveBeenCalledExactlyOnceWith(5, 5);
  expect(publish).toHaveBeenCalledExactlyOnceWith('AB-12');
  binding.dispose();
  expect(native.removeTextChangedListener).toHaveBeenCalledExactlyOnceWith(watcher);
});
