import { dateMask } from '@ngx-daisy/core/input-mask/date';
import { ipv4Mask } from '@ngx-daisy/core/input-mask/ipv4';
import { patternMask } from '@ngx-daisy/core/input-mask/pattern';
import { readMaskValue, writeMaskValue } from '@ngx-daisy/core/input-mask';
import { NativeMaskEditor, type NativeTextSnapshot } from './native-mask-editor';

const snapshot = (
  value: string,
  start = value.length,
  end = start,
  marked = false,
): NativeTextSnapshot => ({
  value,
  selectionStart: start,
  selectionEnd: end,
  marked,
});
const reference = patternMask({ pattern: 'AA-##' });

it('uses the proposed range for middle and selection replacements and maps the native caret', () => {
  const before = snapshot('AB-12', 0, 3);
  const editor = new NativeMaskEditor(before);
  editor.beforeNativeEdit(before, { start: 0, length: 3, text: 'CD' });
  expect(editor.afterNativeEdit(snapshot('CD12', 2), reference)).toEqual({
    accepted: true,
    value: 'CD-12',
    selectionStart: 2,
    selectionEnd: 2,
    publish: true,
  });
});

it('formats a batch replacement as paste, and rejects a bad IPv4 replacement with the prior selection', () => {
  const mask = ipv4Mask();
  const before = snapshot('');
  const editor = new NativeMaskEditor(before);
  editor.beforeNativeEdit(before, { start: 0, length: 0, text: '192168100254' });
  const pasted = editor.afterNativeEdit(snapshot('192168100254'), mask);
  expect(pasted).toMatchObject({ accepted: true, value: '192.168.100.254', selectionStart: 15 });
  const selected = snapshot('192.168.100.254', 8, 11);
  editor.beforeNativeEdit(selected, { start: 8, length: 3, text: 'abc' });
  expect(editor.afterNativeEdit(snapshot('192.168.abc.254', 11), mask)).toEqual({
    accepted: false,
    value: selected.value,
    selectionStart: 8,
    selectionEnd: 11,
    publish: false,
  });
});

it('uses the prior caret to delete the editable character next to an intervening literal', () => {
  const mask = patternMask({ pattern: '##-##' });
  const before = snapshot('12-34', 3);
  const editor = new NativeMaskEditor(before);
  editor.beforeNativeEdit(before, { start: 2, length: 1, text: '' });
  expect(editor.afterNativeEdit(snapshot('1234', 2), mask)).toMatchObject({
    value: '13-4',
    selectionStart: 1,
    publish: true,
  });
});

it('uses forward deletion from the data after a literal', () => {
  const mask = patternMask({ pattern: '##-##' });
  const before = snapshot('12-34', 2);
  const editor = new NativeMaskEditor(before);
  editor.beforeNativeEdit(before, { start: 2, length: 1, text: '' });
  expect(editor.afterNativeEdit(snapshot('1234', 2), mask)).toMatchObject({
    value: '12-4',
    selectionStart: 3,
    publish: true,
  });
});

it('does not infer the replacement location from a diff of repeated characters', () => {
  const mask = patternMask({ pattern: '##-##' });
  const before = snapshot('11-11', 1);
  const editor = new NativeMaskEditor(before);
  editor.beforeNativeEdit(before, { start: 0, length: 1, text: '' });
  expect(editor.afterNativeEdit(snapshot('1-11', 0), mask)).toMatchObject({
    value: '11-1',
    selectionStart: 0,
    publish: true,
  });
});

it('buffers the initial marked text and normalizes only the unmarked UTF-16 composition', () => {
  const mask = patternMask({ pattern: 'E-##', tokens: { E: /📦/u } });
  const editor = new NativeMaskEditor(snapshot(''));
  editor.beforeNativeEdit(snapshot(''), { start: 0, length: 0, text: 'p' });
  expect(editor.afterNativeEdit(snapshot('p', 1, 1, true), mask)).toBeUndefined();
  editor.beforeNativeEdit(snapshot('p', 1, 1, true), { start: 0, length: 1, text: '📦12' });
  expect(editor.afterNativeEdit(snapshot('📦12'), mask)).toMatchObject({
    value: '📦-12',
    selectionStart: 5,
    publish: true,
  });
  expect(editor.afterNativeEdit(snapshot('📦-12'), mask)).toMatchObject({ publish: false });
});

it('restores the original form display when confirmed composition fails a predicate', () => {
  const mask = {
    acceptsEdit: (value: string) => /^[A-Z]{0,5}$/.test(value),
    format: (value: string) => ({ text: value, positions: [] }),
  };
  const initial = snapshot('AB', 1);
  const editor = new NativeMaskEditor(initial);
  expect(editor.afterNativeEdit(snapshot('ApB', 2, 2, true), mask)).toBeUndefined();
  expect(editor.afterNativeEdit(snapshot('AぴB', 2), mask)).toEqual({
    accepted: false,
    value: 'AB',
    selectionStart: 1,
    selectionEnd: 1,
    publish: false,
  });
});

it('invalidates an in-flight edit on an external reset', () => {
  const editor = new NativeMaskEditor(snapshot('AB-12'));
  editor.beforeNativeEdit(snapshot('AB-12'), { start: 5, length: 0, text: '3' });
  editor.reset(snapshot('XY-98'));
  expect(editor.afterNativeEdit(snapshot('XY-98'), reference)).toMatchObject({
    value: 'XY-98',
    publish: false,
  });
});

it('reads the formatted default, raw token string or typed value without changing the edit display', () => {
  expect(readMaskValue('AB-12', reference, 'formatted')).toBe('AB-12');
  expect(readMaskValue('AB-12', reference, 'raw')).toBe('AB12');
  expect(writeMaskValue('AB12', reference, 'raw')).toBe('AB-12');
  const calendar = dateMask();
  expect(readMaskValue('2026-12-0', calendar, 'typed')).toBeNull();
  expect(readMaskValue('2026-12-07', calendar, 'typed')).toEqual(new Date('2026-12-07T00:00:00Z'));
  expect(writeMaskValue(new Date('2026-12-07T00:00:00Z'), calendar, 'typed')).toBe('2026-12-07');
  expect(() => readMaskValue('AB-12', reference, 'typed')).toThrow(TypeError);
});
