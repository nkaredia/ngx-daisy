# Native Carousel and Diff

## Carousel

Import `DsyCarousel` and `DsyCarouselItem` from `@ngx-daisy/native/carousel`. Apply `dsyCarousel` to a native `StackLayout` and place each slide on a direct child with `dsyCarouselItem`. Slides can contain native text, images, and controls.

```html
<StackLayout dsyCarousel label="Workspace tours" [(activeIndex)]="selected">
  <GridLayout dsyCarouselItem label="Design studio">
    <label text="Design studio"></label>
  </GridLayout>
  <GridLayout dsyCarouselItem label="Operations hub">
    <label text="Operations hub"></label>
  </GridLayout>
</StackLayout>
```

Swipes use the platform's scroll view. The nearest slide updates the zero-based `activeIndex` during native scrolling. Choose intrinsic slide sizes with `slideSize="auto"` or fill the viewport along the scroll axis with `slideSize="full"`. For a vertical carousel, set `vertical` and use `viewportHeight` to choose the scrollable region's height. `snap` determines start, center, or end alignment for button and programmatic navigation.

Call `go(index)` for programmatic navigation. `loop` lets these actions wrap. Set `controls` to hide the Previous and Next buttons when the app provides equivalent controls. There is no autoplay. Override visible button names with `previousLabel` and `nextLabel`. `viewportClass`, `controlsClass`, and `buttonClass` style the component's containers and buttons. Only the active slide receives interaction and appears to assistive technologies. The standard buttons announce the active slide's name and position.

The viewport uses its actual measured dimensions. Carousel observes direct child positions only when the native layout changes and uses those cached bounds during scroll events. Button transitions use the OS scroll animation when motion is enabled.

## Diff

Import `DsyDiff`, `DsyDiffBefore`, and `DsyDiffAfter` from `@ngx-daisy/native/diff`. Use a `StackLayout` with `dsyDiff`, then mark the two matching visual layers with `dsyDiffBefore` and `dsyDiffAfter`.

```html
<StackLayout
  dsyDiff
  label="Compare shipping card layouts"
  beforeLabel="Original"
  beforeDescription="Tracking and arrival have equal emphasis"
  afterLabel="Updated"
  afterDescription="The arrival time is larger than the tracking code"
  [(position)]="comparison"
>
  <image dsyDiffBefore src="~/assets/original.png" stretch="aspectFill"></image>
  <image dsyDiffAfter src="~/assets/updated.png" stretch="aspectFill"></image>
</StackLayout>
```

The platform slider exposes the `position` model as the percentage of the original view revealed. The view displays values clamped to 0–100 whole percent. Set `valueText` to provide custom percentage wording, `description` for extra instructions, and `disabled` to prevent changes from the slider. The label and description of each layer are available even when its artwork is fully covered. Use `beforeDescription` and `afterDescription` to convey the useful visual differences. The artwork itself is noninteractive and excluded from accessibility to avoid duplicate or partly clipped content.

Use `stageHeight` for the height in native points, `dsyColor` for the slider palette, and `stageClass`, `dividerClass`, or `sliderClass` to style the corresponding parts. Both views stay at the same full-stage scale. The divider and revealed layer follow the logical start side.
