# Native anchored popovers

Native Dropdown and Select host live Angular views in a platform popover. iOS uses an anchored UIKit popover that remains a popover on iPhone. Android uses a focusable `PopupWindow` anchored to the trigger. The platform draws the outer surface and owns the transition. Angular still renders the original option and action templates, including bindings, icons and native controls. See [UIKit popover presentation](https://developer.apple.com/documentation/uikit/uipopoverpresentationcontroller) and [Android PopupWindow](https://developer.android.com/reference/android/widget/PopupWindow).

`@ngx-daisy/native/popover` also supports an in-app RootLayout layer for consumers that need to style the entire panel or dismissal backdrop.

## App setup

Provide a NativeScript RootLayout around the app's navigation host. For example:

<!-- prettier-ignore -->
```html
<RootLayout>
  <Frame>
    <Page actionBarHidden="true">
      <!-- app content -->
    </Page>
  </Frame>
</RootLayout>
```

Native Modal also uses a RootLayout inside its presented window. Keep these hosts for layered overlays. Both presentations require a loaded anchor. The native presentation uses the anchor's platform window, while the layered presentation also requires an initialized RootLayout.

## Generic service

Inject `DsyPopoverService` and call `open(anchorView, templateOrComponent, config)`. Content can be an Angular `TemplateRef` with multiple native views or a standalone component type. A template keeps its declaring Angular context and injector and remains reactive while open. Opening a popover creates fresh content, and closing destroys it.

The service defaults to `presentation: 'layer'`. Pass `presentation: 'native'` to get the same platform presentation used by Dropdown and Select. A nonempty `backdropClass` uses the layer so that the app can style its dismissal backdrop.

| Property        | Behavior                                                                                                 |
| --------------- | -------------------------------------------------------------------------------------------------------- |
| `presentation`  | `'layer'` by default or `'native'` for the iOS or Android popover                                        |
| `interaction`   | `'modal'` by default. `'nonmodal'` uses the layer and lets the anchor retain focus.                      |
| `label`         | Visible panel heading alongside an accessible close control                                              |
| `width`         | A DIP number or `'anchor'` (the default), bounded to the available width                                 |
| `maxHeight`     | Maximum panel height, 360 DIP by default. Long content scrolls.                                          |
| `placement`     | Preferred `'auto'`, `'bottom'` or `'top'`. The panel can flip to fit.                                    |
| `align`         | Preferred start/left or end/right alignment with the trigger. UIKit positions its body around the arrow. |
| `gap`           | Trigger-to-panel spacing, 6 DIP by default                                                               |
| `panelClass`    | Class on the content host for native presentation or on the full panel for layered presentation          |
| `backdropClass` | Class on the full-screen dismissal target, using layered presentation                                    |
| `theme`         | Shared theme definition or reactive getter                                                               |
| `injector`      | Parent injector for component content                                                                    |
| `initialFocus`  | Callback returning the preferred native focus target                                                     |
| `restoreFocus`  | Restores the loaded trigger on ordinary dismissal by default                                             |

The returned reference has an `opened` promise, a replayed/completing `closed` observable and idempotent `close(reason?)`. Close reasons distinguish dismissal, selection, owner disposal, replacement and presentation failure. The service completes cleanup before mounting a replacement.

## Interaction and lifecycle

Both presentations bound width and height to the available area and scroll long content inside the panel. UIKit anchors its arrow to the trigger and places the body within the window's safe area. Android measures against the visible window area to fit above or below the trigger. The RootLayout layer computes its own position within the safe area. Native presenters use platform transitions and honor the shared [motion preference](native-motion.md).

When the trigger or content changes size, the popover updates its position. Ancestor scrolling, page navigation, anchor unloading and app suspension close it. The visible close button and outside taps dismiss both presentations. Escape is handled by a native responder on iOS and a native key handler on Android. The focusable Android window can handle Android Back. In an app-level `activityBackPressed` handler, give an active popover priority before navigating.

```ts
if (popovers.closeActive()) {
  event.cancel = true;
  return;
}
// Continue app navigation handling.
```

During presentation, the service hides the underlying page from accessibility for a platform popover or hides the RootLayout's background views for a layered popover. It restores their previous state during cleanup. iOS exposes modal accessibility scope and the accessibility escape action. On ordinary dismissal, focus returns to the loaded trigger unless disabled by configuration. Owner disposal and replacement skip focus restoration. Give custom interactive controls meaningful native labels and keep decorative views out of accessibility traversal.

Autocomplete uses the nonmodal layer so people can keep editing while suggestions update. The page remains accessible, taps outside the panel reach the page, and the focused editor retains the keyboard. The panel follows its anchor during scrolling and fits around the iOS keyboard. Layered popovers use the nearest loaded RootLayout above the anchor, including the RootLayout inside Modal. The owning control handles dismissal when editing ends. [Native Autocomplete](native-data-inputs.md#autocomplete)

Searchable Select places its filter in the anchored platform popover. The `pinnedHeader` slot keeps the filter and popover heading visible while the options scroll. The panel assigns initial native focus to the filter and restores focus to the trigger on ordinary dismissal. [Native Searchable Select](native-form-composition.md#searchable-select)

## Panel appearance

With native presentation, UIKit controls the popover's material, corners, arrow and shadow. Its light or dark appearance follows the declaring theme. Android uses a themed popup background and native elevation. `panelClass` applies to the inner NativeScript content host, so apps can style the content without taking over the system shell.

### Layered material and shadows

The iOS layer uses System Thin Material inside the rounded panel and keeps the surrounding page sharp. Its light or dark material and base-100 tint follow the declaring theme. Android uses an opaque theme surface. [UIVisualEffectView](https://developer.apple.com/documentation/uikit/uivisualeffectview)

The layered iOS material switches to an opaque base-100 surface when Reduce Transparency or Increase Contrast is enabled. Preference changes take effect while the panel is open. An explicit background color or image on the panel also takes precedence over the material. [Reduce Transparency](https://developer.apple.com/documentation/uikit/uiaccessibility/isreducetransparencyenabled), [Increase Contrast](https://developer.apple.com/documentation/uikit/uiaccessibility/isdarkersystemcolorsenabled)

Layered popovers, compact Modal and the showcase's temporary navigation drawer use `--dsy-native-overlay-shadow`. The native theme adapter derives the shadow from the theme's light or dark color scheme. The layered popover's `--radius-box` rounds the panel and clips the material while its shadow draws outside. [NativeScript styling](https://docs.nativescript.org/guide/styling)

For a layered popover, pass a `panelClass` that overrides `box-shadow` or sets `--dsy-native-overlay-shadow`.

```scss
.quiet-overlay {
  --dsy-native-overlay-shadow: 0 4 12 rgba(0, 0, 0, 0.18);
}
.flat-overlay {
  box-shadow: none;
}
```

## Dropdown content

`ng-template[dsyDropdownContent]` accepts native layouts, labels, provider-owned icons, badges and interactive controls. Apply `DsyDropdownItem` to a Button for a standard action or a GridLayout or StackLayout for a custom row. An enabled action emits `triggered` and closes the dropdown. Give layout actions an explicit `label` and add a `description` when it helps explain the action. Use a separate sibling view for an independent control such as a toggle so it can update its own state and keep the popover open.

The Dropdown showcase binds its notification switch with Angular Signal Forms. This keeps the control's boolean model separate from NativeScript's `checkedChange` property events.

`panelWidth` (280 DIP by default or `'anchor'`) and `maxHeight` control sizing. Use `panelClass` for the inner host, app classes and native properties for individual rows, and DsyButton for the trigger. The detached content inherits the declaring DsyTheme reactively. Add section headings as ordinary native views in the template.

## Select options

Select keeps its left-aligned value and decorative trailing chevron. Its panel matches the trigger width, uses shared theme tokens, and applies a choice immediately. Outside dismissal preserves the value. Signal Forms labels, touch/error state, disabled/read-only/hidden guards and native focus forwarding remain intact.

Use `panelClass`, `optionClass`, `maxHeight`, `triggerClass` and `indicatorClass` for visual slots. Import `DsySelectOptionTemplate` to render a custom option layout.

<!-- prettier-ignore -->
```html
<GridLayout dsySelect [options]="regions" [(value)]="region">
  <ng-template dsySelectOption let-option let-selected="selected">
    <GridLayout columns="*, auto">
      <Label [text]="option.label" [fontWeight]="selected ? '600' : '400'"></Label>
      <Label col="1" [text]="option.value.toUpperCase()" class="text-xs text-primary"></Label>
    </GridLayout>
    <Label [text]="option.description ?? ''" textWrap="true" class="text-xs opacity-60"></Label>
  </ng-template>
</GridLayout>
```

`$implicit` is the original DsySelectOption and `selected` is a boolean. The native row Button owns activation, disabled state, checked indication and accessibility. Use the template for visuals, including labels, badges and app-owned provider icons. For independently interactive content, use a Dropdown template. The generic `@ngx-daisy/native/menu` offers the same item renderer for other short action lists, with an optional item template and class.

## Verification

Run `yarn check:native` before `yarn test:native`. Positioning and lifecycle tests cover flipping, clamping, scrolling bounds, cancellation, owner unloading, cleanup, focus restoration and stale selections. Verify the platform presentations separately on iOS and Android, including rich content, outside dismissal, Escape and Android Back, focus restoration, rotation, large text and assistive technology.

On iPhone 17 / iOS 26.5, simulator touch tests opened Dropdown with one tap, toggled notifications while the panel stayed open, dismissed it with an outside tap, and reopened it to pin the collection. Select displayed custom delivery rows and updated the trigger and delivery estimate when Canada was selected.

The simulator also verified that Dropdown dismissed during app backgrounding and reopened on return. The Modal showcase filtered and chose a workspace from a UIKit Searchable Select, then chose a city from a layered Autocomplete with the software keyboard open and saved both values in the dialog.

Hardware Escape with the UIKit Searchable Select's search field focused remains a known gap. The iPhone simulator reproduced it with hardware keyboard forwarding enabled.

On the Android API 36 emulator, both showcase examples ran in a focused NativeScript test app. The notification switch changed while Dropdown stayed open. The disabled action stayed inactive, the enabled action closed the popup and updated the example, and Back and outside taps dismissed it. Select rendered the custom options and committed Canada on tap. The full Android showcase still has its existing startup issue. See [native showcase verification](native-showcase.md).

### Previous RootLayout checks

Before the platform presenters were added, iPhone 17 / iOS 26.5 simulator checks covered rich Dropdown rows, disabled destructive actions, custom Select options, immediate form updates, above- and below-trigger anchoring, Escape dismissal and restoration of background accessibility entries. These checks included accessibility-tree inspection. VoiceOver operation still requires direct verification.

The same simulator checks confirmed panel-only frosted material, theme-specific light/dark appearance, rounded clipping and shadows for the layered Dropdown, compact Modal and temporary drawer. Material unit checks covered explicit background overrides, mocked accessibility preferences and cleanup. These results apply to the layered presentation.
