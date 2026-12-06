# Native navigation

The Menu, Tabs, Breadcrumbs and Steps families use NativeScript controls. The application owns its routes and navigation effects.

| Family      | Entry point                     | Native host                  |
| ----------- | ------------------------------- | ---------------------------- |
| Menu        | `@ngx-daisy/native/menu`        | `StackLayout[dsyMenu]`       |
| Tabs        | `@ngx-daisy/native/tabs`        | `GridLayout[dsyTabs]`        |
| Breadcrumbs | `@ngx-daisy/native/breadcrumbs` | `ScrollView[dsyBreadcrumbs]` |
| Steps       | `@ngx-daisy/native/steps`       | `StackLayout[dsySteps]`      |

## Menu

Project native Buttons with `dsyLink` or `dsyButton` and apply `dsyMenuItem` to style each row. Bind the button's own `active` and `disabled` state and handle its `pressed` output. `orientation` and `size` control the layout. Use `Label[dsyMenuTitle]` for a section heading and `StackLayout[dsyMenuSubmenu]` with an `opened` model to disclose nested navigation. The nested panel uses Collapse and retains the projected native views. Use [Dropdown](native-popover.md) for anchored action menus.

<!-- prettier-ignore -->
```html
<StackLayout dsyMenu>
  <Label dsyMenuTitle text="Workspace"></Label>
  <Button dsyLink dsyMenuItem text="Reports" [active]="isReports()" (pressed)="openReports()"></Button>
  <StackLayout dsyMenuSubmenu title="Projects">
    <Button dsyLink dsyMenuItem text="Recent projects" (pressed)="openRecent()"></Button>
  </StackLayout>
</StackLayout>
```

## Tabs

Project native `Button[dsyTab]` headers and `dsyTabPanel` views. Use `[(selectedValue)]` with matching string values or `[(selectedIndex)]` for positional selection. Positional panels can use projection order or an explicit zero-based `dsyTabPanel` index. Named selection follows reorder. When a requested item is disabled or unavailable, the first enabled item is displayed. User presses update both models. Application writes update the display without overwriting the other model.

Native tab buttons expose selected and disabled states. Inactive panels remain instantiated and are removed from interaction and accessibility. A panel moving out of selection gives up editing focus. `orientation`, `placement`, `variant`, `size` and `listClass` configure the tab list.

<!-- prettier-ignore -->
```html
<GridLayout dsyTabs label="Account" [(selectedValue)]="accountTab">
  <Button dsyTab text="Profile" value="profile"></Button>
  <Button dsyTab text="Billing" value="billing"></Button>
  <StackLayout dsyTabPanel value="profile"><Label text="Profile settings"></Label></StackLayout>
  <StackLayout dsyTabPanel value="billing"><Label text="Billing details"></Label></StackLayout>
</GridLayout>
```

## Breadcrumbs

Each projected `dsyBreadcrumbItem` renders a DsyLink until marked `current`. The current entry renders a static label. Bind `pressed` to your router or supply an optional system `href`. The native trail scrolls horizontally. Lucide separators are decorative.

<!-- prettier-ignore -->
```html
<ScrollView dsyBreadcrumbs label="Project trail">
  <GridLayout dsyBreadcrumbItem text="Projects" (pressed)="openProjects()"></GridLayout>
  <GridLayout dsyBreadcrumbItem text="Invoices" current></GridLayout>
</ScrollView>
```

## Steps

Project `StackLayout[dsyStep]` children. In `progress` mode, supply `current` and `completed` for app-owned milestones. In the default `workflow` mode, use `[(selectedIndex)]`, a header press, or `next()` and `previous()` to browse retained panels. `selectionChange` reports successful user and imperative navigation.

In a linear workflow, earlier required steps need a valid, non-pending Angular Signal Forms `stepControl` or an explicit `completed` state. The first blocking field is marked touched so its validation can be displayed. `optional` allows a step to be skipped and `editable="false"` prevents returning through the workflow controls. The app can choose a starting panel through `selectedIndex` and own any programmatic selection. `reset()` resets navigation and interaction markers. Reset form values in the application when needed.

<!-- prettier-ignore -->
```html
<StackLayout dsySteps #setup="dsySteps" label="Workspace setup" linear>
  <StackLayout dsyStep label="Details" [stepControl]="fields.name">
    <TextField dsyInput [formField]="fields.name"></TextField>
    <Button dsyButton text="Continue" (pressed)="setup.next()"></Button>
  </StackLayout>
  <StackLayout dsyStep label="Review">
    <Label text="Review workspace"></Label>
    <Button dsyButton text="Back" (pressed)="setup.previous()"></Button>
  </StackLayout>
</StackLayout>
```
