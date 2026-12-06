# Native layout foundations

Stack, Join and Indicator place native views while the projected controls retain their own behavior. Link exposes native navigation through a real NativeScript Button with a link accessibility role. All four families inherit the surrounding native theme.

| Family    | Entry point                   | Native host                | Projected item marker |
| --------- | ----------------------------- | -------------------------- | --------------------- |
| Stack     | `@ngx-daisy/native/stack`     | `GridLayout[dsyStack]`     | `dsyStackItem`        |
| Join      | `@ngx-daisy/native/join`      | `StackLayout[dsyJoin]`     | `dsyJoinItem`         |
| Indicator | `@ngx-daisy/native/indicator` | `GridLayout[dsyIndicator]` | `dsyIndicatorItem`    |
| Link      | `@ngx-daisy/native/link`      | `Button[dsyLink]`          |                       |

## Stack

Place `dsyStackItem` on each direct projected view. The first is the front layer and can contain interactive content. Up to two rear layers show the depth and stay outside the accessibility tree. Additional layers collapse. Use `position` (`top`, `bottom`, `start` or `end`) to choose which edge shows the rear layers, and `offset` to set their spacing in density-independent units. Apply theme utilities to the projected views’ surfaces.

<!-- prettier-ignore -->
```html
<GridLayout dsyStack position="bottom" [offset]="8">
  <Label dsyStackItem text="Current proposal" class="rounded-box bg-base-200 p-4"></Label>
  <Label dsyStackItem text="Previous proposal" class="rounded-box bg-primary"></Label>
</GridLayout>
```

## Join

Set `orientation` to `horizontal` or `vertical` and mark each direct native view with `dsyJoinItem`. Join squares adjoining edges and preserves each outside corner. Each control supplies its own label, focus, disabled state and activation. Use Angular control flow to remove a member so the remaining items can update their edges.

<!-- prettier-ignore -->
```html
<StackLayout dsyJoin orientation="horizontal">
  <Button dsyButton dsyJoinItem variant="outline" text="Day"></Button>
  <Button dsyButton dsyJoinItem variant="outline" text="Week"></Button>
  <Button dsyButton dsyJoinItem variant="outline" text="Month"></Button>
</StackLayout>
```

## Indicator

Project a main view and one or more passive status views marked `dsyIndicatorItem`. Set `horizontal` to `start`, `center` or `end`, and `vertical` to `top`, `middle` or `bottom`. Each indicator rests inside the selected edge and allows interaction with the main content. Status text stays available to assistive technology. Use `decorative` when the main content already communicates the same status.

<!-- prettier-ignore -->
```html
<GridLayout dsyIndicator>
  <Label text="Support inbox" class="rounded-box bg-base-200 p-6"></Label>
  <Label
    dsyIndicatorItem
    horizontal="end"
    vertical="top"
    text="3 unread"
    class="rounded-full bg-accent px-2 text-accent-content"
  ></Label>
</GridLayout>
```

## Link

Set `text` and optionally `dsyColor`, `underline`, `active`, `disabled` or an explicit `accessibilityLabel`. For in-app navigation, handle `pressed` with the app’s router. Supply an `href` to open a URL via the operating system and handle `openFailed` if the destination can be unavailable.

<!-- prettier-ignore -->
```html
<Button dsyLink text="Billing guide" dsyColor="primary" (pressed)="openBillingGuide()"></Button>
```
