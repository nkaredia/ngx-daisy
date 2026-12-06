# Native Toast and Tooltip

## Toast

Use Toast for short status messages that can be dismissed independently of the current task. Import `DsyToast` and `DsyToastService` from `@ngx-daisy/native/toast`. Place the stack in the same native `GridLayout` cell as the content it overlays. The stack inherits the local theme and collapses when empty. Provide the service at component scope to keep notifications within a preview, page or dialog. With the root service, mount an outlet in the app shell.

```ts
import { inject } from '@angular/core';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyToast, DsyToastService } from '@ngx-daisy/native/toast';

// Include DsyButton and DsyToast in imports. Provide DsyToastService for a local outlet.
readonly toasts = inject(DsyToastService);
```

```html
<GridLayout>
  <StackLayout>
    <button
      dsyButton
      text="Generate export"
      (pressed)="toasts.show('Export is ready', { color: 'success' })"
    ></button>
  </StackLayout>
  <StackLayout dsyToast horizontal="end" vertical="bottom"></StackLayout>
</GridLayout>
```

| Input                | Behavior                                              |
| -------------------- | ----------------------------------------------------- |
| `horizontal`         | `start`, `center` or `end`                            |
| `vertical`           | `top`, `middle` or `bottom`                           |
| `maxHeight`          | Maximum height in device-independent units            |
| `toastClass`         | Styles the scrollable stack                           |
| `messageClass`       | Styles notification surfaces                          |
| `dismissLabel`       | Prefix for the accessible name of each dismiss button |
| `dismissButtonClass` | Styles each native dismiss button                     |

`show(text, options)` returns the notification ID. Call `dismiss(id)` to close one or `clear()` to close all. Messages persist by default. Supply a positive `duration` in milliseconds for a message that can safely expire. Touch and assistive focus within a message pause its timer. Apps can add independent pause reasons with `pause(id, reason)` and `resume(id, reason)`. `setAccessibility({ persistent: true })` cancels scheduled expiration. A scoped service clears its timers on destruction.

Each notification has a named dismiss button. Showing and expiring messages leaves existing focus in place. The outlet uses a native announcement on iOS and a live region on Android. Choose `announcement: 'off'` to suppress a message's announcement or apply app-wide preferences to the service. Android supports polite and assertive live-region priority. iOS follows its system announcement behavior. Keep critical instructions and actions available in persistent app content. [UIKit accessibility announcements](https://developer.apple.com/documentation/uikit/uiaccessibility/notification/announcement) and [Android live regions](<https://developer.android.com/reference/android/view/View#setAccessibilityLiveRegion(int)>)

## Tooltip

Attach `DsyTooltip` from `@ngx-daisy/native/tooltip` to a dedicated native help `Button`. The button toggles a nonmodal panel in the nearest active `RootLayout`. The panel uses the shared popover's anchor positioning, viewport bounds, theme and motion. Keep actions outside a tooltip and use a named Button to show the help.

```html
<GridLayout columns="*, auto">
  <label text="Billing cycle"></label>
  <button
    col="1"
    dsyButton
    text="Help"
    accessibilityLabel="Billing cycle help"
    dsyTooltip="Your payment is collected on the first day of the billing cycle."
    position="bottom"
  ></button>
</GridLayout>
```

| Input             | Behavior                                                  |
| ----------------- | --------------------------------------------------------- |
| `dsyTooltip`      | Text for the visible and announced help                   |
| `tooltipDisabled` | Suppresses help independently of the Button               |
| `position`        | Prefers `top` or `bottom`, flipping when space is limited |
| `align`           | Aligns the panel to the `start` or `end` of the anchor    |
| `tooltipColor`    | Inherits the overlay theme or applies a semantic color    |
| `panelWidth`      | Preferred width, clamped to the viewport                  |
| `tooltipClass`    | Applies a class to the panel when opened                  |
| `announce`        | Announces the text when opened, enabled by default        |

The Button can be activated again to close the tooltip. It leaves other controls interactive and retains focus on the trigger. Help text remains accessible inside the visible panel. Navigation and anchor unloading close the panel. `#help="dsyTooltip"` exposes `opened()`, `show()`, `hide()` and `toggle()` to the template. Keep essential instructions visible next to the relevant control. [Native overlay setup](native-popover.md)
