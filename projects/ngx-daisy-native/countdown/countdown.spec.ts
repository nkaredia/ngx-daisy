import { TestBed } from '@angular/core/testing';
import { DsyCountdown } from './public-api';

it('renders only the supplied count and updates native text and accessibility metadata', async () => {
  const fixture = TestBed.createComponent(DsyCountdown);
  fixture.componentRef.setInput('value', 9);
  fixture.componentRef.setInput('digits', 3);
  fixture.componentRef.setInput('label', '9 seconds remaining');
  await fixture.whenStable();
  expect(fixture.nativeElement.text).toBe('009');
  expect(fixture.nativeElement.accessibilityLabel).toBe('9 seconds remaining');
  expect(fixture.nativeElement.accessibilityLiveRegion).toBe('none');

  fixture.componentRef.setInput('value', 8);
  fixture.componentRef.setInput('label', '8 seconds remaining');
  fixture.componentRef.setInput('announcement', 'polite');
  await fixture.whenStable();
  expect(fixture.nativeElement.text).toBe('008');
  expect(fixture.nativeElement.accessibilityLabel).toBe('8 seconds remaining');
  expect(fixture.nativeElement.accessibilityLiveRegion).toBe('polite');

  fixture.componentRef.setInput('value', -1);
  fixture.componentRef.setInput('digits', 2);
  fixture.componentRef.setInput('label', '');
  await fixture.whenStable();
  expect(fixture.nativeElement.text).toBe('00');
  expect(fixture.nativeElement.accessibilityLabel).toBe('00');
});
