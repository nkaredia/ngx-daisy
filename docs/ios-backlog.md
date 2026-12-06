# iOS component backlog

The [native catalog](../projects/native-showcase/src/app/shell/catalog.ts) contains all 73 component routes in the [web catalog](catalog.md), plus the separate Input Masking guide. The native package remains shared across platforms. This backlog records component coverage and iOS simulator and device verification.

Check off a family when its native entry point, showcase page and authored examples are available and its applicable interactions have been verified on iOS. Run `yarn check:native` before `yarn test:native`. Both platform bundles remain part of the package checks. Android emulator and device testing is outside this pass. See [native architecture](native.md) and [showcase conventions](native-showcase.md).

## Loader, Rating and OTP

The iPhone 17 simulator verified Loader pause, resume and section overlay, with screenshots of the themed determinate ring and infinity artwork. Rating selection and clearing passed. OTP retained a leading zero, kept all six digits through automatic keyboard dismissal and submitted the verification example. SMS autofill remains a device check.

- [x] Loader (`/loaders`)
- [x] Rating (`/ratings`)
- [x] OTP (`/otp`)

## Form composition and pickers

The iPhone 17 simulator verified Label focus, Validator error recovery, and Filter selection and clearing. Calendar displayed localized dates, enforced availability and accepted a day. Datepicker accepted a typed date, opened its calendar from an active editor and committed a different day. Autocomplete kept the keyboard open through filtering, then committed a custom row and dismissed. See [native field patterns](native-form-composition.md), [Calendar and Datepicker](native-calendar.md) and [Autocomplete](native-data-inputs.md#autocomplete).

- [x] Label (`/labels`)
- [x] Validator (`/validators`)
- [x] Filter (`/filters`)
- [x] Calendar (`/calendars`)
- [x] Datepicker (`/datepickers`)
- [x] Searchable Select (`/searchable-selects`)
- [x] Autocomplete (`/autocompletes`)
- [x] File Input (`/file-inputs`)

Searchable Select kept its search field above the keyboard while results scrolled. Choosing a custom result committed the option, and dismissing an empty search preserved the previous value. File Input opened the iOS Files picker, preserved the value on cancel, attached a local receipt and cleared the field. See [Searchable Select](native-form-composition.md) and [File Input](native-data-inputs.md#file-input).

### Input Masking guide

- [x] Native Input Masking guide (`/input-masking`) with opt-in formatters and all 15 legacy presets. The iPhone simulator verified rapid date entry, deletion, paste over a selection, raw and typed form values, IPv4 input, Indian digit grouping, German currency and percentage points. [Native Input Masking](native-data-inputs.md#input-masking)
- [ ] Verify native Undo and marked-text composition with an iOS input method.

## Layout and navigation foundations

Drawer uses separate backdrop and panel motion in over mode and shares space with its content in side mode. The simulator verified backdrop dismissal and both modes. Stack exposed the front card and kept the backing cards decorative. Join preserved control selection, Indicator followed its status, and Link exposed a native link and activated its action. See [Drawer](native-drawer.md) and [native layouts](native-layouts.md).

The iPhone simulator verified navigation menu links and submenus, native tab panel retention, breadcrumb current-page state, Dock and Navbar actions, pagination boundaries, and live custom Megamenu panels. Steps verified required input, keyboard dismissal, and state across forward and back navigation. See [native navigation](native-navigation.md) and [navigation surfaces](native-navigation-surfaces.md).

- [x] Drawer (`/drawers`)
- [x] Stack (`/stacks`)
- [x] Join (`/joins`)
- [x] Indicator (`/indicators`)
- [x] Link (`/links`)
- [x] Menu (`/menus`)
- [x] Tabs (`/tabs`)
- [x] Steps (`/steps`)
- [x] Breadcrumbs (`/breadcrumbs`)
- [x] Dock (`/docks`)
- [x] Navbar (`/navbars`)
- [x] Pagination (`/pagination`)
- [x] Megamenu (`/megamenus`)

## Data display

The iPhone simulator verified that Collapse keeps an edited note across dismissal and reopening, and Accordion coordinates single-open and multiple-open modes. List retains native row actions. Stats preserves metrics across orientation changes, and Status follows visible service state. See [native disclosures](native-disclosures.md) and [native Data Display](native-data-display.md).

The iPhone simulator also verified Avatar image restoration and fallback, Chat review state across alignment changes, Timeline progress, app-owned Countdown updates, a single accessible label for a Keyboard Shortcuts group, and Radial Progress completion. See [native visual content](native-visual-content.md), [progress and shortcuts](native-progress-and-shortcuts.md), and [native feedback](native-feedback.md).

The iPhone simulator verified Carousel button and swipe navigation, Diff clipping and disabled-state retention, and Table's three-state sort cycle and custom cells. Aura kept its projected action available, Text Rotate paused its app-owned timer, Hover 3D retained its projected action, and Hover Gallery worked through buttons and a swipe. See [Carousel and Diff](native-carousel-diff.md), [native Table](native-table.md), and [visual effects](native-visual-effects.md).

- [x] Collapse (`/collapses`)
- [x] Accordion (`/accordions`)
- [x] Avatar (`/avatars`)
- [x] Chat Bubbles (`/chat`)
- [x] List (`/lists`)
- [x] Stat (`/stats`)
- [x] Status (`/statuses`)
- [x] Timeline (`/timelines`)
- [x] Countdown (`/countdowns`)
- [x] Carousel (`/carousels`)
- [x] Diff (`/diffs`)
- [x] Table (`/tables`)
- [x] Aura (`/auras`)
- [x] Keyboard Shortcuts (`/keyboard`)
- [x] Text Rotate (`/text-rotate`)
- [x] Hover 3D (`/hover-3d`)
- [x] Hover Gallery (`/hover-galleries`)

## Feedback, layout and mockups

The iPhone simulator verified timed Toast dismissal, two independently dismissible persistent notifications, native Tooltip help and its dismissal, Footer links, Hero actions, the Mask outline and half-shape clipping. The mockup pages retained projected content and actions inside Browser, Code, Phone and Window frames. See [native feedback](native-feedback.md), [native layouts](native-layouts.md) and the [native mockups](native-mockups.md).

- [x] Radial Progress (`/radial-progress`)
- [x] Toast (`/toasts`)
- [x] Tooltip (`/tooltips`)
- [x] Footer (`/footers`)
- [x] Hero (`/heroes`)
- [x] Mask (`/masks`)
- [x] Browser Mockup (`/browser-mockups`)
- [x] Code Mockup (`/code-mockups`)
- [x] Phone Mockup (`/phone-mockups`)
- [x] Window Mockup (`/window-mockups`)

## iOS device and accessibility verification

On iPhone 17 with iOS 26.5, the UIKit Dropdown opened on one tap, kept custom switches interactive, ignored disabled items, and supported outside dismissal and repeated openings. Its placement stayed anchored during rotation, and the 33-preset theme menu scrolled to the last option. Dark appearance was checked. Select committed a custom Canada option, updated the trigger and dismissed. See [popover verification](native-popover.md#verification).

- [ ] Check VoiceOver navigation, activation, selected and disabled announcements, background isolation, escape, and focus restoration for platform popovers and modal dialogs. Check field labels, validation messages, and status announcements in the wider catalog.
- [x] Verify one Button `pressed` event per tap on iPhone. The simulator passed single, rapid double and held presses after the native feedback fix and confirmed the disabled button stayed disabled.
- [ ] Check hardware keyboard traversal and Escape in the current UIKit presenter, including an editable child inside a Dropdown. Verify software keyboard avoidance and text editing in pickers and forms.
- [ ] Check accessibility text sizes for wrapping, control reachability, and dismissal in short and long menus. Verify these behaviours across the existing component pages.
- [ ] Verify [Reduce Motion](native-motion.md) for new components and existing popover, modal, and drawer transitions. Check appearance under iOS Reduce Transparency and Increase Contrast.
- [ ] Verify popovers inside a modal, dismissal during app backgrounding and route changes, and reopening during an outgoing transition. Check that dismissal leaves no stale view or callback.
- [ ] Verify iPad portrait and landscape, narrow multitasking widths, and the wide showcase sidebar and playground layouts.
- [ ] Verify direct editing, exact-source clipboard copying and Theme Builder JSON import on iOS. Exercise device-dependent behaviours such as OTP autofill and document selection with a physical iPhone where the simulator cannot reproduce them.
