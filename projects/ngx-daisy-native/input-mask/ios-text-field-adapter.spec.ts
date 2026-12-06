import type { TextField } from '@nativescript/core';
import { patternMask } from '@ngx-daisy/core/input-mask/pattern';
import { bindIOSMaskEditor } from './ios-text-field-adapter';

const observer = vi.hoisted(() => ({
  add: vi.fn(),
  remove: vi.fn(),
}));
vi.mock('@nativescript/core', () => ({
  Application: {
    ios: { addNotificationObserver: observer.add, removeNotificationObserver: observer.remove },
  },
}));

function mount() {
  vi.stubGlobal('UITextFieldTextDidChangeNotification', 'text changed');
  const native = {
    text: 'AB',
    beginningOfDocument: { offset: 0 },
    selectedTextRange: { start: { offset: 2 }, end: { offset: 2 } },
    markedTextRange: null as object | null,
    offsetFromPositionToPosition: (from: { offset: number }, to: { offset: number }) =>
      to.offset - from.offset,
  };
  const original = vi.fn((_source: unknown, _range: unknown, _replacement: string) => true);
  const field = {
    ios: native,
    get text() {
      return native.text;
    },
    set text(value: string) {
      native.text = value;
    },
    setSelection: vi.fn((start: number, end: number) => {
      native.selectedTextRange = { start: { offset: start }, end: { offset: end } };
    }),
    textFieldShouldChangeCharactersInRangeReplacementString: original,
  };
  const mask = patternMask({ pattern: 'AA-##' });
  const publish = vi.fn();
  const binding = bindIOSMaskEditor(
    field as unknown as TextField,
    () => mask,
    () => true,
    publish,
  );
  const propose = (start: number, length: number, replacement: string) => {
    const method = Reflect.get(field, 'textFieldShouldChangeCharactersInRangeReplacementString');
    return method.call(field, native, { location: start, length }, replacement);
  };
  return { native, field, original, publish, binding, propose };
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('keeps the original delegate decision and waits until UIKit commits before fixing the caret', () => {
  const { native, field, original, publish, binding, propose } = mount();
  expect(propose(2, 0, '1')).toBe(true);
  expect(original).toHaveBeenCalledOnce();
  expect(publish).not.toHaveBeenCalled();
  expect(native.text).toBe('AB');

  native.text = 'AB1';
  native.selectedTextRange = { start: { offset: 3 }, end: { offset: 3 } };
  observer.add.mock.calls[0][1]({ object: native });
  vi.runAllTimers();

  expect(native.text).toBe('AB-1');
  expect(field.setSelection).toHaveBeenCalledExactlyOnceWith(4, 4);
  expect(publish).toHaveBeenCalledExactlyOnceWith('AB-1');
  binding.dispose();
  expect(field.textFieldShouldChangeCharactersInRangeReplacementString).toBe(original);
  expect(observer.remove).toHaveBeenCalledOnce();
});

it('drops pending correction on programmatic replacement and unload', () => {
  const { native, publish, binding, propose } = mount();
  propose(2, 0, '1');
  native.text = 'AB1';
  binding.write('CD-12');
  vi.runAllTimers();
  expect(native.text).toBe('CD-12');
  expect(publish).not.toHaveBeenCalled();

  propose(4, 1, '3');
  native.text = 'CD-13';
  binding.dispose();
  vi.runAllTimers();
  expect(publish).not.toHaveBeenCalled();
});

it('corrects each committed keystroke before the next edit and ignores a model echo', () => {
  const { native, publish, binding, propose } = mount();
  const didChange = observer.add.mock.calls[0][1];
  propose(2, 0, '1');
  native.text = 'AB1';
  native.selectedTextRange = { start: { offset: 3 }, end: { offset: 3 } };
  didChange({ object: native });
  expect(native.text).toBe('AB-1');

  propose(4, 0, '2');
  native.text = 'AB-12';
  native.selectedTextRange = { start: { offset: 5 }, end: { offset: 5 } };
  binding.write('AB-1');
  didChange({ object: native });
  expect(native.text).toBe('AB-12');
  expect(publish.mock.calls).toEqual([['AB-1'], ['AB-12']]);
});

it('formats a UIKit paste that replaces a selected value and places the caret after the result', () => {
  const { native, field, publish, propose } = mount();
  native.selectedTextRange = { start: { offset: 0 }, end: { offset: 2 } };
  expect(propose(0, 2, 'CD56')).toBe(true);
  native.text = 'CD56';
  native.selectedTextRange = { start: { offset: 4 }, end: { offset: 4 } };
  observer.add.mock.calls[0][1]({ object: native });

  expect(native.text).toBe('CD-56');
  expect(field.setSelection).toHaveBeenCalledExactlyOnceWith(5, 5);
  expect(publish).toHaveBeenCalledExactlyOnceWith('CD-56');
});
