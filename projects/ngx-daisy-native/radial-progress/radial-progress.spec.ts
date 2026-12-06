import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyLoader } from '@ngx-daisy/native/loader';
import { DsyRadialProgress } from './radial-progress';

vi.mock('@nativescript/core', () => ({
  Application: {},
  Color: class {},
  ImageSource: class {},
  Utils: {},
  isIOS: false,
  isAndroid: false,
}));

it('uses the same bounded percentage in the ring and its visible value', async () => {
  const fixture = TestBed.createComponent(DsyRadialProgress);
  const setProgress = async (value: number, max: number) => {
    fixture.componentRef.setInput('value', value);
    fixture.componentRef.setInput('max', max);
    await fixture.whenStable();
  };
  const meter = () => fixture.debugElement.query(By.directive(DsyLoader)).injector.get(DsyLoader);
  const label = () => fixture.debugElement.query(By.css('label')).nativeElement;

  await setProgress(24, 48);
  expect(meter().value()).toBe(50);
  expect(label().text).toBe('50%');
  expect(label().getAttribute('accessibilityHidden')).toBe('true');

  await setProgress(72, 48);
  expect(meter().value()).toBe(100);
  expect(label().text).toBe('100%');

  await setProgress(10, 0);
  expect(meter().value()).toBe(0);
  expect(label().text).toBe('0%');
});
