# Native mockups

The four native mockup families provide themed preview surfaces for projected native content. Use interactive Buttons, inputs, images and other native views directly in the projection.

| Entry point                        | Usage                                                                                                                                                                                                       |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@ngx-daisy/native/mockup-browser` | Attach `dsyMockupBrowser` to a StackLayout and mark the optional address or toolbar view with `dsyBrowserToolbar`.                                                                                          |
| `@ngx-daisy/native/mockup-code`    | Attach `dsyMockupCode` to a StackLayout containing `GridLayout[dsyCodeLine]` lines. The input supplies a decorative prefix and an empty string omits it. Project wrapping Labels for the command or output. |
| `@ngx-daisy/native/mockup-phone`   | Attach `dsyMockupPhone` to a StackLayout with projected screen content. Override its inner slots through `displayClass` and `cameraClass`.                                                                  |
| `@ngx-daisy/native/mockup-window`  | Attach `dsyMockupWindow` to a StackLayout, optionally set a window `title` and project actual toolbar actions via `dsyWindowToolbar`.                                                                       |

Provide accessible labels for controls in the preview. The phone camera, window dots and code prompt are decorative. The browser and device frames render views supplied by the app. To display external pages, choose a native WebView and own its navigation.
