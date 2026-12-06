# Native timelines, countdowns and keycaps

| Family    | Entry point                   | Native host                |
| --------- | ----------------------------- | -------------------------- |
| Timeline  | `@ngx-daisy/native/timeline`  | `StackLayout[dsyTimeline]` |
| Countdown | `@ngx-daisy/native/countdown` | `Label[dsyCountdown]`      |
| Keycaps   | `@ngx-daisy/native/kbd`       | `Label[dsyKbd]`            |

## Timeline

Add a `GridLayout[dsyTimelineItem]` for each milestone. Set `orientation` to `vertical` or `horizontal` on the Timeline host. For long horizontal timelines, put the timeline inside a horizontal NativeScript ScrollView. Apply `bodyClass` and `markerClass` to style individual milestones, and project any additional details into the item.

The title, time and state form a single native heading label. `stateLabel` customizes the default state text and `label` replaces the full announcement. Projected details keep their own accessible content. The marker and connecting line are decorative.

<!-- prettier-ignore -->
```html
<StackLayout dsyTimeline orientation="vertical">
  <GridLayout dsyTimelineItem title="Order confirmed" time="9:30 AM" state="complete">
    <Label text="Payment has cleared."></Label>
  </GridLayout>
  <GridLayout dsyTimelineItem title="Preparing shipment" state="current"></GridLayout>
</StackLayout>
```

## Countdown

Pass the latest numeric `value` to a Countdown Label. The app owns its clock, duration, updates and completion behavior. `digits` controls minimum zero padding and `size` changes the text size. Supply a `label` with the value and its unit when context matters. Announcements are off by default and can be enabled with `announcement` when the app needs state changes announced.

<!-- prettier-ignore -->
```html
<Label dsyCountdown [value]="seconds()" [label]="seconds() + ' seconds remaining'"></Label>
```

## Keycaps

`DsyKbd` displays a keycap with optional size and an accessible name for abbreviated text. Add `DsyKbdGroup` to a FlexboxLayout when a group should expose one meaningful shortcut label. The same keycaps can appear on their own. The app owns any hardware keyboard handling.

<!-- prettier-ignore -->
```html
<FlexboxLayout dsyKbdGroup label="Command and K, open the command menu">
  <Label dsyKbd text="⌘" label="Command"></Label>
  <Label text="+" accessibilityHidden="true"></Label>
  <Label dsyKbd text="K"></Label>
</FlexboxLayout>
```
