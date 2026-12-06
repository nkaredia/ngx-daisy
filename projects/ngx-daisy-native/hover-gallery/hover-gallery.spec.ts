import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyButton } from '@ngx-daisy/native/button';
import { SwipeDirection } from '@nativescript/core';
import { DsyHoverGallery } from './public-api';

vi.mock('@nativescript/core', () => ({
  isIOS: true,
  Utils: {},
  SwipeDirection: { left: 1, right: 2, up: 4, down: 8 },
}));

it('uses native navigation and horizontal swipes to reach the first ten accessible images', async () => {
  const fixture = TestBed.createComponent(DsyHoverGallery);
  const images = Array.from({ length: 12 }, (_, index) => ({
    src: '~/scene-' + (index + 1) + '.png',
    alt: 'Scene ' + (index + 1),
  }));
  fixture.componentRef.setInput('images', images);
  fixture.componentRef.setInput('activeIndex', 100);
  fixture.componentRef.setInput('controls', false);
  await fixture.whenStable();
  const buttons = () => fixture.debugElement.queryAll(By.directive(DsyButton));
  const image = () => fixture.debugElement.query(By.css('image, img'));
  expect(image().nativeElement.accessibilityLabel).toBe('Scene 10');
  expect(buttons()).toHaveLength(2);

  buttons()[1].triggerEventHandler('tap', {});
  await fixture.whenStable();
  expect(fixture.componentInstance.activeIndex()).toBe(0);
  expect(image().nativeElement.accessibilityLabel).toBe('Scene 1');

  image().triggerEventHandler('swipe', { direction: SwipeDirection.up });
  expect(fixture.componentInstance.activeIndex()).toBe(0);
  image().triggerEventHandler('swipe', { direction: SwipeDirection.left });
  await fixture.whenStable();
  expect(image().nativeElement.accessibilityLabel).toBe('Scene 2');
  fixture.componentRef.setInput('controls', true);
  await fixture.whenStable();
  expect(buttons()).toHaveLength(12);
});
