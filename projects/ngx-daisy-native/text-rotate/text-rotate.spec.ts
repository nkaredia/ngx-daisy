import { TestBed } from '@angular/core/testing';
import { DsyTextRotate } from './public-api';

vi.mock('@nativescript/core', () => ({ isIOS: true, Utils: {} }));

afterEach(() => vi.unstubAllGlobals());

it('displays app-owned selection with a stable name and immediate updates under Reduce Motion', async () => {
  let reduced = false;
  vi.stubGlobal('UIAccessibilityIsReduceMotionEnabled', () => reduced);
  const fixture = TestBed.createComponent(DsyTextRotate);
  const label = fixture.nativeElement;
  label.isLoaded = true;
  const cancel = vi.fn();
  const animation = vi.fn(() => ({
    isPlaying: true,
    play: vi.fn(() => new Promise(() => {})),
    cancel,
  }));
  label.createAnimation = animation;
  fixture.componentRef.setInput('items', [
    'First',
    'Second',
    'Third',
    'Fourth',
    'Fifth',
    'Sixth',
    'Seventh',
  ]);
  fixture.debugElement.triggerEventHandler('loaded', {});
  await fixture.whenStable();
  expect(label.text).toBe('First');
  expect(label.accessibilityLabel).toBe('First, Second, Third, Fourth, Fifth, Sixth');
  expect(animation).not.toHaveBeenCalled();

  fixture.componentRef.setInput('activeIndex', 1);
  await fixture.whenStable();
  expect(label.text).toBe('Second');
  expect(label.accessibilityLabel).toBe('First, Second, Third, Fourth, Fifth, Sixth');
  expect(animation).toHaveBeenCalledOnce();

  reduced = true;
  fixture.componentRef.setInput('activeIndex', 100);
  await fixture.whenStable();
  expect(label.text).toBe('Sixth');
  expect(label.opacity).toBe(1);
  expect(label.translateY).toBe(0);
  expect(cancel).toHaveBeenCalledOnce();
  expect(animation).toHaveBeenCalledOnce();
});
