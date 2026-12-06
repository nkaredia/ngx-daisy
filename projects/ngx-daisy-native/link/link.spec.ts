import { TestBed } from '@angular/core/testing';
import { Utils } from '@nativescript/core';
import { DsyLink } from './public-api';

vi.mock('@nativescript/core', () => ({
  Utils: { openUrlAsync: vi.fn() },
  isIOS: false,
  isAndroid: false,
}));

it('emits one enabled native press and guards a stale press when disabled', async () => {
  const fixture = TestBed.createComponent(DsyLink);
  const pressed = vi.fn();
  fixture.componentInstance.pressed.subscribe(pressed);
  fixture.componentRef.setInput('text', 'Open billing guide');
  await fixture.whenStable();

  expect(fixture.nativeElement.getAttribute('accessibilityRole')).toBe('link');
  expect(fixture.nativeElement.accessibilityLabel).toBe('Open billing guide');
  fixture.debugElement.triggerEventHandler('tap', {});
  expect(pressed).toHaveBeenCalledOnce();

  fixture.componentRef.setInput('disabled', true);
  await fixture.whenStable();
  fixture.debugElement.triggerEventHandler('tap', {});
  expect(fixture.nativeElement.isEnabled).toBe(false);
  expect(pressed).toHaveBeenCalledOnce();
  expect(Utils.openUrlAsync).not.toHaveBeenCalled();
});

it('hands a URL to the native operating system and reports when it cannot open', async () => {
  const fixture = TestBed.createComponent(DsyLink);
  const refused = vi.fn();
  const open = vi.mocked(Utils.openUrlAsync);
  open.mockResolvedValueOnce(false);
  fixture.componentInstance.openFailed.subscribe(refused);
  fixture.componentRef.setInput('href', '  https://example.com/help  ');
  await fixture.whenStable();

  fixture.debugElement.triggerEventHandler('tap', {});
  await fixture.whenStable();
  expect(open).toHaveBeenCalledExactlyOnceWith('https://example.com/help');
  expect(refused).toHaveBeenCalledExactlyOnceWith('https://example.com/help');
});
