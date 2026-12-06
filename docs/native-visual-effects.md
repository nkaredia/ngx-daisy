# Native visual effects

The native Aura, Text Rotate, Hover 3D and Hover Gallery families use NativeScript views. Their controls are reachable by touch, and the animated effects use [shared motion preferences](native-motion.md).

| Family        | Entry point                       | Native host                    |
| ------------- | --------------------------------- | ------------------------------ |
| Aura          | `@ngx-daisy/native/aura`          | `GridLayout[dsyAura]`          |
| Text Rotate   | `@ngx-daisy/native/text-rotate`   | `Label[dsyTextRotate]`         |
| Hover 3D      | `@ngx-daisy/native/hover-3d`      | `GridLayout[dsyHover3d]`       |
| Hover Gallery | `@ngx-daisy/native/hover-gallery` | `StackLayout[dsyHoverGallery]` |

## Aura

Project a native view into the rounded frame. `preset` supports gold, silver, rainbow and holo. Use `size` for frame thickness, `dual` for an additional inner edge, `glow` for the theme shadow and `contentClass` to style the neutral inner surface. The frame is static and the projected controls retain their native events.

<!-- prettier-ignore -->
```html
<GridLayout dsyAura preset="holo" glow>
  <Button dsyButton text="Approve launch" (pressed)="approve()"></Button>
</GridLayout>
```

## Text Rotate

Pass up to six `items` and bind the app's `activeIndex`. Native Text Rotate presents the selected phrase and can animate changes with `animated` and `duration`. The app owns interval timing, pausing and selection. The default accessible name lists the rendered phrases. Supply a stable `label` when the phrase list needs more context.

<!-- prettier-ignore -->
```html
<Label dsyTextRotate [items]="phrases" [activeIndex]="currentPhrase()" />
<Button dsyButton text="Next phrase" (pressed)="advance()" />
```

## Hover 3D

Bind `tilted` from a deliberate action, such as a native preview button. `angle` and `duration` set the decorative transform and transition. `disabled` and system Reduce Motion keep the surface flat. Projected controls can keep their own events and focus. Use `surfaceClass` for the inner native layout.

<!-- prettier-ignore -->
```html
<GridLayout dsyHover3d [tilted]="preview()">
  <Button dsyButton text="Open collection" (pressed)="openCollection()" />
</GridLayout>
<Button dsyButton text="Preview tilt" (pressed)="preview.set(!preview())" />
```

## Hover Gallery

Pass up to ten `DsyGalleryImage` entries with `src` and meaningful `alt` text. Bind `[(activeIndex)]` when the app needs the selection. Users can swipe horizontally or press the previous and next buttons. Set `controls` to false to replace the numbered shortcuts with the current position. The previous and next buttons remain available when the gallery has multiple images. `height`, `stageClass` and `controlsClass` style the image and controls.

The native showcase uses offline PNG conversions of the existing mountain, coast and desert SVG illustrations in `projects/showcase/public/display`.

<!-- prettier-ignore -->
```html
<StackLayout dsyHoverGallery [images]="trailViews" [(activeIndex)]="selectedView" label="Trail views">
</StackLayout>
```
