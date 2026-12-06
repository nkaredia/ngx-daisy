# Native Collapse and Accordion

Import `DsyCollapse` from `@ngx-daisy/native/collapse` for a single disclosure. The native Button displays the heading and exposes a localizable `expandedLabel` or `collapsedLabel` as its accessibility value. Choose `indicator="arrow"` or `indicator="plus"` to display a decorative Lucide icon. Use `trigger="button"` to put a separate action beside the title, with `openLabel` and `closeLabel` for its text.

```html
<StackLayout dsyCollapse title="Delivery instructions" indicator="arrow" [(opened)]="expanded">
  <TextField dsyInput label="Courier note" [(value)]="note"></TextField>
</StackLayout>
```

The body accepts native layouts, form controls, and other projected app content. It stays mounted so a form field keeps its value across disclosure changes. Closing removes the body from accessibility and releases focus held inside it. Disabled headings reject user activation. Applications can still control the model and call `open()` or `close()`. `focus()` forwards native focus to an enabled heading. Use `titleClass` and `contentClass` to style their respective slots.

Import `DsyAccordion` from `@ngx-daisy/native/accordion` to coordinate a group of disclosures. A Collapse used on its own keeps independent state. An Accordion keeps one of its own items open at a time. Set `multi` to allow more than one open item. `openAll()` applies in multi mode and `closeAll()` works in either mode. A nested disclosure stays independent unless placed in its own Accordion.

```html
<StackLayout dsyAccordion>
  <StackLayout dsyCollapse title="Shipping information" indicator="arrow">
    <label text="Orders ship in two business days." textWrap="true"></label>
  </StackLayout>
  <StackLayout dsyCollapse title="Returns and exchanges" indicator="arrow">
    <label text="You have 30 days to request a return." textWrap="true"></label>
  </StackLayout>
</StackLayout>
```

Both families share native height motion. The visible content clips while its layout height changes, so adjacent items move with it. The transition respects the shared motion settings and handles interrupted open and close requests. It falls back to immediate layout when reduced motion is active or the panel has no measured width. [Native motion](native-motion.md)

The native showcase has separate `/collapses` and `/accordions` pages. The Collapse examples demonstrate a projected editor and a separate disclosure button. The Accordion examples demonstrate single-open and independent modes. Unit tests cover model state, disabled actions, captured focus, retained projected content, interrupted motion, and unload cleanup.
