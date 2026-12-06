import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyCarousel, DsyCarouselItem } from './carousel';

vi.mock('@nativescript/core', () => ({ isIOS: false, Utils: {} }));

@Component({
  imports: [DsyCarousel, DsyCarouselItem],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyCarousel [(activeIndex)]="index" [loop]="loop()" [slideSize]="size()">
      <GridLayout dsyCarouselItem label="First"><Label text="First"></Label></GridLayout>
      <GridLayout dsyCarouselItem label="Second"><Label text="Second"></Label></GridLayout>
      <GridLayout dsyCarouselItem label="Third"><Label text="Third"></Label></GridLayout>
    </StackLayout>
  `,
})
class Host {
  readonly index = signal(0);
  readonly loop = signal(false);
  readonly size = signal<'auto' | 'full'>('auto');
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const carousel = fixture.debugElement.query(By.directive(DsyCarousel));
  const slides = carousel.queryAll(By.directive(DsyCarouselItem));
  const viewport = carousel.query(By.css('scrollview'));
  const native = viewport.nativeElement;
  const scroll = vi.fn((offset: number) => (native.horizontalOffset = offset));
  Object.assign(native, {
    isLoaded: true,
    horizontalOffset: 0,
    scrollableWidth: 240,
    getActualSize: () => ({ width: 120, height: 100 }),
    scrollToHorizontalOffset: scroll,
  });
  slides.forEach(({ nativeElement }, index) =>
    Object.assign(nativeElement, {
      getActualSize: () => ({ width: 120, height: 100 }),
      getLocationRelativeTo: () => ({ x: 120 * index, y: 0 }),
    }),
  );
  viewport.triggerEventHandler('layoutChanged', {});
  await fixture.whenStable();
  return { fixture, carousel, slides, viewport, native, scroll };
}

it('tracks native user scrolling without snapping back and keeps only the active slide accessible', async () => {
  const { fixture, slides, viewport, native, scroll } = await setup();
  expect(slides.map((slide) => slide.nativeElement.getAttribute('accessibilityHidden'))).toEqual([
    'false',
    'true',
    'true',
  ]);
  native.horizontalOffset = 130;
  viewport.triggerEventHandler('scroll', { scrollX: 130, scrollY: 0 });
  fixture.detectChanges();
  expect(fixture.componentInstance.index()).toBe(1);
  expect(scroll).not.toHaveBeenCalled();
  expect(
    slides.map((slide) => slide.nativeElement.getAttribute('isUserInteractionEnabled')),
  ).toEqual(['false', 'true', 'false']);
});

it('aligns programmatic navigation once, ignores the native echo and uses the measured full size', async () => {
  const { fixture, carousel, native, scroll, viewport, slides } = await setup();
  const component = carousel.componentInstance as DsyCarousel;
  const host = fixture.componentInstance;
  host.size.set('full');
  fixture.detectChanges();
  expect(slides[0].nativeElement.getAttribute('width')).toBe('120');
  component.go(100);
  fixture.detectChanges();
  expect(host.index()).toBe(2);
  expect(scroll).toHaveBeenCalledExactlyOnceWith(240, false);
  viewport.triggerEventHandler('scroll', {
    scrollX: native.horizontalOffset,
    scrollY: 0,
  });
  fixture.detectChanges();
  expect(host.index()).toBe(2);
  host.loop.set(true);
  fixture.detectChanges();
  component.go(-1);
  expect(host.index()).toBe(2);
  component.go(3);
  fixture.detectChanges();
  expect(host.index()).toBe(0);
  expect(scroll).toHaveBeenLastCalledWith(0, false);
});

it('follows a UIKit drag that interrupts a programmatic scroll before its final callback', async () => {
  const { fixture, carousel, native, scroll, viewport } = await setup();
  scroll.mockImplementation(() => 0);
  const component = carousel.componentInstance as DsyCarousel;
  component.go(1);
  fixture.detectChanges();

  native.ios = { dragging: true };
  native.horizontalOffset = 240;
  viewport.triggerEventHandler('scroll', { scrollX: 240, scrollY: 0 });
  fixture.detectChanges();
  expect(fixture.componentInstance.index()).toBe(2);
  expect(scroll).toHaveBeenCalledExactlyOnceWith(120, false);
});
