import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { ScrollEventData, ScrollView, View } from '@nativescript/core';
import type { TouchGestureEventData } from '@nativescript/core/ui/gestures';
import { DsyButton } from '@ngx-daisy/native/button';
import { DSY_MOTION_CONFIG, nativeMotionEnabled } from '@ngx-daisy/native/motion';

export type DsyCarouselSnap = 'start' | 'center' | 'end';
export type DsyCarouselSlideSize = 'auto' | 'full';

type Size = { readonly width: number; readonly height: number };
type SlideFrame = Size & { readonly x: number; readonly y: number };
type CarouselLayout = {
  readonly viewport: Size;
  readonly slides: readonly SlideFrame[];
  readonly maxOffset: number;
  readonly vertical: boolean;
  readonly rtl: boolean;
};

function sameSize(first: Size, second: Size): boolean {
  return first.width === second.width && first.height === second.height;
}

function sameLayout(first: CarouselLayout | null, second: CarouselLayout | null): boolean {
  if (first === second) return true;
  return (
    first !== null &&
    second !== null &&
    first.vertical === second.vertical &&
    first.rtl === second.rtl &&
    first.maxOffset === second.maxOffset &&
    sameSize(first.viewport, second.viewport) &&
    first.slides.length === second.slides.length &&
    first.slides.every((slide, index) => {
      const next = second.slides[index];
      return slide.x === next.x && slide.y === next.y && sameSize(slide, next);
    })
  );
}

function alignedOffset(layout: CarouselLayout, index: number, align: DsyCarouselSnap): number {
  const slide = layout.slides[index];
  let factor = align === 'center' ? 0.5 : align === 'end' ? 1 : 0;
  if (layout.rtl && !layout.vertical) factor = 1 - factor;
  return layout.vertical
    ? slide.y - (layout.viewport.height - slide.height) * factor
    : slide.x - (layout.viewport.width - slide.width) * factor;
}

@Directive({
  selector: '[dsyCarouselItem]',
  standalone: true,
  host: {
    class: 'dsy-native-carousel-item',
    '[attr.width]': 'carousel?.vertical() ? null : carousel?.fullExtent()',
    '[attr.height]': 'carousel?.vertical() ? carousel?.fullExtent() : null',
    '[attr.accessibilityHidden]': '!active()',
    '[attr.isUserInteractionEnabled]': 'active()',
  },
})
export class DsyCarouselItem {
  readonly label = input('');
  readonly element = inject<ElementRef<View>>(ElementRef).nativeElement;
  protected readonly carousel = inject(DsyCarousel, {
    optional: true,
    skipSelf: true,
  });
  protected readonly active = computed(
    () => !this.carousel || this.carousel.activeSlide() === this,
  );
}

/** Native scrolling with Angular-projected slides and explicit navigation controls. */
@Component({
  selector: 'StackLayout[dsyCarousel]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  imports: [DsyButton],
  templateUrl: './carousel.html',
  styleUrl: './carousel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-carousel' },
})
export class DsyCarousel {
  readonly label = input('Slides');
  readonly activeIndex = model(0);
  readonly vertical = input(false, { transform: booleanAttribute });
  readonly loop = input(false, { transform: booleanAttribute });
  readonly controls = input(true, { transform: booleanAttribute });
  readonly snap = input<DsyCarouselSnap>('start');
  readonly slideSize = input<DsyCarouselSlideSize>('auto');
  readonly viewportHeight = input(200, { transform: numberAttribute });
  readonly viewportClass = input('');
  readonly controlsClass = input('');
  readonly buttonClass = input('');
  readonly previousLabel = input('Previous slide');
  readonly nextLabel = input('Next slide');

  readonly items = contentChildren(DsyCarouselItem, { descendants: false });
  readonly index = computed(() => {
    const index = this.activeIndex();
    return Math.max(
      0,
      Math.min(this.items().length - 1, Number.isFinite(index) ? Math.trunc(index) : 0),
    );
  });
  readonly activeSlide = computed(() => this.items()[this.index()]);
  private readonly viewport = viewChild<unknown, ElementRef<ScrollView>>('viewport', {
    read: ElementRef,
  });
  private readonly track = viewChild<unknown, ElementRef<View>>('track', {
    read: ElementRef,
  });
  private readonly motion = inject(DSY_MOTION_CONFIG);
  private readonly destroyRef = inject(DestroyRef);
  private readonly viewportSize = signal<Size>({ width: 0, height: 0 }, { equal: sameSize });
  private readonly layout = signal<CarouselLayout | null>(null, {
    equal: sameLayout,
  });
  private selectionFromScroll?: { index: number; layout: CarouselLayout };
  private pendingOffset?: { start: number; target: number };
  private previousLayout?: CarouselLayout;
  private measureQueued = false;

  readonly fullExtent = computed(() => {
    if (this.slideSize() !== 'full') return null;
    const size = this.viewportSize();
    return (this.vertical() ? size.height : size.width) || null;
  });
  protected readonly verticalHeight = computed(() => {
    const height = this.viewportHeight();
    return this.vertical() ? (Number.isFinite(height) && height > 0 ? height : 200) : null;
  });
  protected readonly counter = computed(() =>
    this.items().length ? `${this.index() + 1} / ${this.items().length}` : '0 / 0',
  );
  protected readonly currentDescription = computed(() => {
    const name = this.activeSlide()?.label();
    return name ? `${name}, ${this.counter()}` : this.counter();
  });

  constructor() {
    effect(() => {
      const viewport = this.viewport()?.nativeElement;
      const layout = this.layout();
      const index = this.index();
      const snap = this.snap();
      if (!viewport || !layout?.slides[index]) return;
      const fromScroll = this.selectionFromScroll;
      this.selectionFromScroll = undefined;
      if (fromScroll?.layout === layout && fromScroll.index === index) return;
      const animate = this.previousLayout === layout && nativeMotionEnabled(this.motion);
      this.previousLayout = layout;
      const target = Math.max(0, Math.min(layout.maxOffset, alignedOffset(layout, index, snap)));
      const current = layout.vertical ? viewport.verticalOffset : viewport.horizontalOffset;
      if (Math.abs(current - target) <= 1) {
        this.pendingOffset = undefined;
        return;
      }
      this.pendingOffset = { start: current, target };
      untracked(() => {
        if (layout.vertical) viewport.scrollToVerticalOffset(target, animate);
        else viewport.scrollToHorizontalOffset(target, animate);
      });
    });
  }

  go(value: number): void {
    const count = this.items().length;
    const index = Number.isFinite(value) ? Math.trunc(value) : 0;
    this.activeIndex.set(
      !count
        ? 0
        : this.loop()
          ? ((index % count) + count) % count
          : Math.max(0, Math.min(count - 1, index)),
    );
  }

  protected move(distance: number): void {
    const before = this.index();
    this.go(before + distance);
    if (before !== this.index())
      this.viewport()?.nativeElement.accessibilityAnnouncement?.(this.currentDescription());
  }

  protected measure(): void {
    // The viewport can emit layoutChanged before UIKit has placed its scroll content.
    if (this.measureQueued) return;
    this.measureQueued = true;
    void Promise.resolve().then(() => {
      this.measureQueued = false;
      if (!this.destroyRef.destroyed) this.measureLayout();
    });
  }

  private measureLayout(): void {
    const viewport = this.viewport()?.nativeElement;
    const track = this.track()?.nativeElement;
    if (!viewport || !track || !viewport.isLoaded) return;
    const size = viewport.getActualSize();
    if (!size?.width || !size.height) return;
    this.viewportSize.set(size);
    const vertical = this.vertical();
    const slides: SlideFrame[] = [];
    for (const item of this.items()) {
      const frame = item.element.getLocationRelativeTo(track);
      const dimensions = item.element.getActualSize();
      if (!frame || !dimensions || !(vertical ? dimensions.height : dimensions.width)) return;
      slides.push({ ...frame, ...dimensions });
    }
    this.layout.set({
      viewport: size,
      slides,
      vertical,
      rtl: viewport.direction === 'rtl',
      maxOffset: vertical ? viewport.scrollableHeight : viewport.scrollableWidth,
    });
  }

  protected unload(): void {
    this.layout.set(null);
    this.pendingOffset = undefined;
    this.previousLayout = undefined;
    this.selectionFromScroll = undefined;
  }

  protected interrupt(raw: unknown): void {
    if ((raw as TouchGestureEventData).action === 'down') this.pendingOffset = undefined;
  }

  protected scrolled(raw: unknown): void {
    const event = raw as ScrollEventData;
    if (!this.layout()?.maxOffset) this.measureLayout();
    const layout = this.layout();
    if (!layout?.maxOffset || !layout.slides.length) return;
    const offset = layout.vertical ? event.scrollY : event.scrollX;
    if (!Number.isFinite(offset)) return;
    const native = this.viewport()?.nativeElement.ios as
      { tracking?: boolean; dragging?: boolean; decelerating?: boolean } | undefined;
    if (native?.tracking || native?.dragging || native?.decelerating) {
      this.pendingOffset = undefined;
    }
    if (this.pendingOffset) {
      const { start, target } = this.pendingOffset;
      if (Math.abs(offset - target) <= 1) {
        this.pendingOffset = undefined;
        return;
      }
      // A newer scroll can skip the terminal callback of an animated command.
      if (target > start ? offset < target : offset > target) return;
      this.pendingOffset = undefined;
    }

    const reverse = layout.rtl && !layout.vertical;
    let closest = this.index();
    if (offset <= 1) closest = reverse ? layout.slides.length - 1 : 0;
    else if (offset >= layout.maxOffset - 1) closest = reverse ? 0 : layout.slides.length - 1;
    else {
      let best = Math.abs(alignedOffset(layout, closest, this.snap()) - offset);
      for (let index = 0; index < layout.slides.length; index++) {
        const distance = Math.abs(alignedOffset(layout, index, this.snap()) - offset);
        if (distance < best) {
          closest = index;
          best = distance;
        }
      }
    }
    if (closest === this.index()) return;
    this.selectionFromScroll = { index: closest, layout };
    this.activeIndex.set(closest);
  }
}
