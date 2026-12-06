# Native interaction motion

Native components share `@ngx-daisy/native/motion`, using NativeScript's cancellable native animation engine on iOS and Android. No browser animation runtime or animation package is required. See the [NativeScript animation guide](https://docs.nativescript.org/guide/animations).

| Interaction                                | Motion                                                                                       |
| ------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Button, including dropdown/select triggers | Brief press compression and release                                                          |
| Checkbox, radio and swap                   | Press feedback plus a short settling animation when the model changes                        |
| Dropdown and Select                        | UIKit or Android handles the anchored popover's entrance and exit                            |
| RootLayout popover                         | Panel fades and scales in over 180 ms and out over 120 ms. Backdrop stays clear by default.  |
| FAB actions                                | Fade/slide in and out, retaining closing views until the exit finishes                       |
| Compact dialog                             | Overlay fades; panel fades and grows from 94% to full size, shrinking on exit                |
| Showcase temporary navigation              | Panel slides at full opacity; separate backdrop fades; persistent sidebar remains stationary |
| Toggle, theme controller and range         | Existing OS-owned switch/slider interactions                                                 |

Text editing, focus and keyboard behavior stay owned by the native controls. Static content, icons and form labels do not animate merely because they render. Form values and activation outputs update immediately, independently of animation completion.

## Configuration

Provide an optional application-level preference:

```ts
import { DSY_MOTION_CONFIG } from '@ngx-daisy/native/motion';

// In application bootstrap providers:
{ provide: DSY_MOTION_CONFIG, useValue: { enabled: true, durationScale: 0.75 } }
```

The default duration scale is 1. `enabled: false` or `durationScale: 0` disables library motion. Custom animation durations scale between 0 and 4. Platform popovers and native dialog fades use platform timing when enabled. Native dialog fades use cross dissolve on iOS and an alpha-only window animation on Android. Dialog callers can still request `nativeOptions: { animated: false }`.

The current iOS Reduce Motion preference and Android animator enablement/duration-scale setting are checked when each interaction starts. System accessibility preferences take precedence over application configuration. Disabling motion applies final visual states immediately and preserves dismissal and model updates. Changing a system setting during an already-running transition takes effect on the next interaction.

`DsyMotionPresence` can retain a native layout through an exit:

```html
<GridLayout [dsyMotionVisible]="opened()" [motionFromX]="-288">
  <!-- App-owned panel content -->
</GridLayout>
```

Import the standalone directive. Keep this host mounted; an outer `@if` would remove it before its exit can finish. The directive owns host visibility, opacity and translation. Set `[motionFade]="false"` for a sliding panel that should remain fully opaque, and apply the default fade independently to its backdrop. Use a separate retained host for the combined overlay. Closing content becomes noninteractive and hidden from accessibility immediately. Other components, such as a navigation drawer, must still own focus and background accessibility coordination.

Replacement animations cancel earlier work; stale exit completions cannot hide reopened content. Unloaded controls release animation/listener resources. Default shared motion does not add infinite animations.

## Verification

Native strict templates, both platform JavaScript bundles and regression tests cover preference handling, final states without motion, cancellation, replacement and retained exits. Earlier iPhone 17 simulator checks covered navigation, RootLayout popover opening and dismissal, FAB actions and compact dialog opening and dismissal. See [Native anchored popovers](native-popover.md) for platform popover verification.

## Overlay transition ownership

Platform popovers present the authored views through a single native transition. UIKit receives the animation preference when presenting the popover. Android disables both window animations and enter/exit transitions when motion is off. Selection and action handlers update Angular state immediately. The shared service destroys the detached content after native dismissal finishes.

RootLayout popovers start at zero opacity and become visible through their entrance animation after initial placement. Later measurements update geometry independently of opacity so that the panel does not flash during opening.

Native dialogs retain native Back, outside-dismissal and completion handling. The dialog panel fades/grows in over 180 ms and fades/shrinks out over 120 ms. A retained native root lets the panel finish its exit before native dismissal fades out the remaining overlay; repeated dismissal requests cannot restart the exit or overwrite its result. The narrow platform bridge configures iOS's controller during `showingModally` and Android's dialog window during `loaded`, before presentation draws. Android's [Animation.Toast resource](https://android.googlesource.com/platform/frameworks/base/+/HEAD/core/res/res/values/styles.xml) references [alpha-only entrance animation](https://android.googlesource.com/platform/frameworks/base/+/HEAD/core/res/res/anim/toast_enter.xml); no toast is presented. The native options still control whether animation is enabled.

The Android native dialog window uses a transparent background drawable. The rounded panel supplies its theme surface and shadow; a default opaque window background would leave a square white frame visible around it. This applies with animation enabled or disabled.

Native buttons use theme-derived pressed surfaces instead of whole-control opacity. Solid and soft
variants darken their existing surface by 12%, preserving its alpha and leaving label colors
unchanged. Transparent outline, ghost and link variants use a darkened semantic soft tint. Apps can override pressed theme tokens or use native `backgroundColor` styles.
On iOS, Button compression and highlighted title color follow UIKit control press events. NativeScript delivers the activation independently. Simulator tests verified one activation per single and held press and two for a rapid double tap.
Android buttons set both base elevation and dynamic pressed elevation to zero, avoiding
platform shadows during touch feedback. Select triggers retain their neutral field surface
and darken base-100 while pressed. Disabled controls retain their native interaction guard.
