# Native Drawer

Import `DsyDrawer` from `@ngx-daisy/native/drawer` and apply `dsyDrawer` to a NativeScript GridLayout. Project the navigation into a child marked `dsyDrawerPanel`. The other children form the main content.

<!-- prettier-ignore -->
```html
<GridLayout dsyDrawer #drawer="dsyDrawer" [(opened)]="navigationOpen" label="Projects">
  <StackLayout>
    <Button dsyButton text="Open projects" (pressed)="drawer.open()"></Button>
    <Label text="Project overview"></Label>
  </StackLayout>
  <StackLayout dsyDrawerPanel>
    <Button dsyButton text="Close projects" (pressed)="drawer.close()"></Button>
    <!-- App-owned project links -->
  </StackLayout>
</GridLayout>
```

In `over` mode the panel slides across the content and its backdrop fades. The background is unavailable to touch and accessibility while it is covered. Pressing the backdrop or Android Back closes the drawer. Set `disableClose` to require an explicit close action.

In `side` mode the panel shares the host's layout with the main content. Use `panelWidth` in density-independent units and `position` for start or end. Set `direction="rtl"` when the surrounding layout reads right to left. The over-mode panel leaves room for a backdrop dismissal target.

Use `panelClass` and `backdropClass` to style their surfaces. The panel inherits its theme and uses the shared native overlay shadow in over mode. The motion adapter honors reduced-motion preferences and keeps the panel noninteractive during exit.

Call `open(opener)` with an optional native View to restore its focus after close. Call `close({ restoreFocus: false })` when another view takes focus, such as after navigation. Include a visible close action and a heading in the projected panel.
