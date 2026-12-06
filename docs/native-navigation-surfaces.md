# Native navigation surfaces

Dock, Navbar, Pagination and Megamenu each have a standalone secondary entry point and a dedicated showcase page. Keep route selection and history in your app.

| Entry point                    | Native composition                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@ngx-daisy/native/dock`       | Attach `DsyDock` to a GridLayout with one column per destination. Place native Buttons with `dsyDockItem` in each column and set `active` on the current DsyButton. Place the grid in the bottom row of the app layout.                                                                                                                                                                 |
| `@ngx-daisy/native/navbar`     | Put projected native controls in the `dsyNavbarStart`, `dsyNavbarCenter` and `dsyNavbarEnd` slots. The slots occupy a three-column GridLayout with optional centered branding.                                                                                                                                                                                                          |
| `@ngx-daisy/native/pagination` | Bind `pageIndex`, `pageSize` and `length`. Native previous and next buttons stay within bounds, and the current position can be announced. The `pageChange` event provides the new and previous zero-based indices, normalized page size and length. The view clamps its position when data shrinks. Update your bound index when replacing the app’s results to persist that position. |
| `@ngx-daisy/native/megamenu`   | Supply labeled `ng-template[dsyMegamenuItem]` panels containing native views and controls. The panel uses the shared platform popover, inherits the active theme, and supports its lifecycle and dismissal behaviours.                                                                                                                                                                  |

## Megamenu

Bind `activeIndex` for programmatic selection, or let the native triggers manage it. Disabled items cannot open. Call `close()` through `#menu="dsyMegamenu"` after an app action that dismisses the panel. The menu can also close through standard native popover dismissal. `vertical` changes the trigger layout, `panelWidth` accepts `auto`, `wide` and `full` within the safe viewport, and `buttonClass` and `panelClass` customize the surfaces.

## Accessible navigation

Give the icon-only native buttons a meaningful `accessibilityLabel`. Label navigation groups by purpose, keep each destination operable with a real native button, and bind the active state to the displayed destination. For pagination, provide localized `pageLabel`, `ofLabel`, `previousLabel` and `nextLabel`. Let the app fetch and render the selected page, then expose the result in its own content.
